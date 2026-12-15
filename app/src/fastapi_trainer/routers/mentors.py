"""Заявки на менторство. Участвуют только пользователи с почтой вуза (и админ).

Жизненный цикл: pending → (ментор откликнулся) accepted → (автор подтвердил) confirmed.
Отказаться (→ rejected) может автор — пока заявка открыта, или ментор, который на неё откликнулся.
"""
import uuid
from collections.abc import Iterable
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import or_, select, update
from sqlalchemy.orm import Session

from fastapi_trainer.db import SessionDep
from fastapi_trainer.deps import CurrentUser
from fastapi_trainer.models.mentor_request import MentorRequest, MentorRequestStatus
from fastapi_trainer.models.user import User, UserRole
from fastapi_trainer.schemas.mentors import MentorRequestIn, MentorRequestOut, RejectIn

Status = MentorRequestStatus


def require_university(user: CurrentUser) -> User:
    if not (user.is_university or user.role == UserRole.admin):
        raise HTTPException(403, "Менторство доступно только пользователям с почтой вуза")
    return user


UniversityUser = Annotated[User, Depends(require_university)]

router = APIRouter(prefix="/mentors", tags=["mentors"])


def to_out(session: Session, requests: Iterable[MentorRequest]) -> list[MentorRequestOut]:
    """Заявки + имена автора и ментора одним запросом к users, а не по запросу на заявку."""
    requests = list(requests)
    ids = {r.user_id for r in requests} | {r.who_accepted for r in requests if r.who_accepted}
    names = dict(session.execute(select(User.id, User.name).where(User.id.in_(ids))).tuples().all()) if ids else {}
    return [
        MentorRequestOut(
            id=r.id, user_id=r.user_id, author=names.get(r.user_id, "—"), topic=r.topic,
            description=r.description, date=r.date, slot=r.slot, place=r.place, status=r.status,
            who_accepted=r.who_accepted, mentor=names.get(r.who_accepted) if r.who_accepted else None,
            reject_reason=r.reject_reason, created_at=r.created_at,
        )
        for r in requests
    ]


@router.post("/requests", status_code=201)
def create_request(body: MentorRequestIn, user: UniversityUser, session: SessionDep) -> MentorRequestOut:
    request = MentorRequest(user_id=user.id, **body.model_dump())
    session.add(request)
    session.commit()
    session.refresh(request)  # created_at и status заполняет база
    return to_out(session, [request])[0]


@router.get("/requests")
def list_requests(
    user: UniversityUser,
    session: SessionDep,
    status: Status | None = None,
    limit: Annotated[int, Query(ge=1, le=100)] = 50,
) -> list[MentorRequestOut]:
    query = select(MentorRequest).order_by(MentorRequest.date, MentorRequest.created_at, MentorRequest.id).limit(limit)
    if status is not None:
        query = query.where(MentorRequest.status == status)
    return to_out(session, session.scalars(query))


@router.get("/requests/mine")
def my_requests(user: UniversityUser, session: SessionDep) -> list[MentorRequestOut]:
    """Мои заявки и заявки, на которые я откликнулся как ментор."""
    query = (
        select(MentorRequest)
        .where(or_(MentorRequest.user_id == user.id, MentorRequest.who_accepted == user.id))
        .order_by(MentorRequest.date, MentorRequest.created_at, MentorRequest.id)
    )
    return to_out(session, session.scalars(query))


def change_status(session: Session, request_id: uuid.UUID, *where, **values) -> None:
    """Условный UPDATE: меняем статус, только если заявка всё ещё в нужном состоянии.
    Два ментора, откликнувшиеся одновременно, не перезапишут друг друга — второй получит 409."""
    result = session.execute(update(MentorRequest).where(MentorRequest.id == request_id, *where).values(**values))
    session.commit()
    if result.rowcount == 0:
        if session.get(MentorRequest, request_id) is None:
            raise HTTPException(404, "Заявка не найдена")
        raise HTTPException(409, "Заявка уже в другом состоянии или действие вам недоступно")


@router.post("/requests/{request_id}/accept", status_code=204)
def accept_request(request_id: uuid.UUID, user: UniversityUser, session: SessionDep) -> None:
    change_status(
        session,
        request_id,
        MentorRequest.status == Status.pending,
        MentorRequest.user_id != user.id,  # на свою заявку откликнуться нельзя
        status=Status.accepted,
        who_accepted=user.id,
    )


@router.post("/requests/{request_id}/confirm", status_code=204)
def confirm_request(request_id: uuid.UUID, user: UniversityUser, session: SessionDep) -> None:
    change_status(
        session,
        request_id,
        MentorRequest.status == Status.accepted,
        MentorRequest.user_id == user.id,  # подтверждает только автор
        status=Status.confirmed,
    )


@router.post("/requests/{request_id}/reject", status_code=204)
def reject_request(request_id: uuid.UUID, body: RejectIn, user: UniversityUser, session: SessionDep) -> None:
    change_status(
        session,
        request_id,
        MentorRequest.status.in_([Status.pending, Status.accepted]),
        or_(MentorRequest.user_id == user.id, MentorRequest.who_accepted == user.id),
        status=Status.rejected,
        reject_reason=body.reason,
    )


@router.delete("/requests/{request_id}", status_code=204)
def delete_request(request_id: uuid.UUID, user: UniversityUser, session: SessionDep) -> None:
    request = session.get(MentorRequest, request_id)
    if request is None or (request.user_id != user.id and user.role != UserRole.admin):
        raise HTTPException(404, "Заявка не найдена")  # чужая заявка для вас «не существует»
    session.delete(request)
    session.commit()
