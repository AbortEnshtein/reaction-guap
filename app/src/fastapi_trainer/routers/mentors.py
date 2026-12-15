"""Заявки на менторство.

Жизненный цикл: pending → (ментор откликнулся) accepted → (автор подтвердил) confirmed.
Отказаться (→ rejected) может автор — пока заявка открыта, или ментор, который на неё откликнулся.
"""
import uuid
from typing import Annotated

from fastapi import APIRouter, HTTPException, Query
from sqlalchemy import select, update

from fastapi_trainer.db import SessionDep
from fastapi_trainer.deps import CurrentUser
from fastapi_trainer.models.mentor_request import MentorRequest, MentorRequestStatus
from fastapi_trainer.models.user import UserRole
from fastapi_trainer.schemas.mentors import MentorRequestIn, MentorRequestOut, RejectIn

router = APIRouter(prefix="/mentors", tags=["mentors"])

Status = MentorRequestStatus


@router.post("/requests", status_code=201)
def create_request(body: MentorRequestIn, user: CurrentUser, session: SessionDep) -> MentorRequestOut:
    request = MentorRequest(user_id=user.id, **body.model_dump())
    session.add(request)
    session.commit()
    session.refresh(request)  # created_at и status заполняет база
    return MentorRequestOut.model_validate(request)


@router.get("/requests")
def list_requests(
    user: CurrentUser,
    session: SessionDep,
    status: Status | None = None,
    limit: Annotated[int, Query(ge=1, le=100)] = 50,
) -> list[MentorRequestOut]:
    query = select(MentorRequest).order_by(MentorRequest.created_at.desc(), MentorRequest.id).limit(limit)
    if status is not None:
        query = query.where(MentorRequest.status == status)
    return [MentorRequestOut.model_validate(r) for r in session.scalars(query)]


@router.get("/requests/mine")
def my_requests(user: CurrentUser, session: SessionDep) -> list[MentorRequestOut]:
    query = (
        select(MentorRequest)
        .where(MentorRequest.user_id == user.id)
        .order_by(MentorRequest.created_at.desc(), MentorRequest.id)
    )
    return [MentorRequestOut.model_validate(r) for r in session.scalars(query)]


def change_status(session: SessionDep, request_id: uuid.UUID, *where, **values) -> None:
    """Условный UPDATE: меняем статус, только если заявка всё ещё в нужном состоянии.
    Два ментора, откликнувшиеся одновременно, не перезапишут друг друга — второй получит 409."""
    result = session.execute(update(MentorRequest).where(MentorRequest.id == request_id, *where).values(**values))
    session.commit()
    if result.rowcount == 0:
        if session.get(MentorRequest, request_id) is None:
            raise HTTPException(404, "Заявка не найдена")
        raise HTTPException(409, "Заявка уже в другом состоянии или действие вам недоступно")


@router.post("/requests/{request_id}/accept", status_code=204)
def accept_request(request_id: uuid.UUID, user: CurrentUser, session: SessionDep) -> None:
    change_status(
        session,
        request_id,
        MentorRequest.status == Status.pending,
        MentorRequest.user_id != user.id,  # на свою заявку откликнуться нельзя
        status=Status.accepted,
        who_accepted=user.id,
    )


@router.post("/requests/{request_id}/confirm", status_code=204)
def confirm_request(request_id: uuid.UUID, user: CurrentUser, session: SessionDep) -> None:
    change_status(
        session,
        request_id,
        MentorRequest.status == Status.accepted,
        MentorRequest.user_id == user.id,  # подтверждает только автор
        status=Status.confirmed,
    )


@router.post("/requests/{request_id}/reject", status_code=204)
def reject_request(request_id: uuid.UUID, body: RejectIn, user: CurrentUser, session: SessionDep) -> None:
    change_status(
        session,
        request_id,
        MentorRequest.status.in_([Status.pending, Status.accepted]),
        (MentorRequest.user_id == user.id) | (MentorRequest.who_accepted == user.id),
        status=Status.rejected,
        reject_reason=body.reason,
    )


@router.delete("/requests/{request_id}", status_code=204)
def delete_request(request_id: uuid.UUID, user: CurrentUser, session: SessionDep) -> None:
    request = session.get(MentorRequest, request_id)
    if request is None or (request.user_id != user.id and user.role != UserRole.admin):
        raise HTTPException(404, "Заявка не найдена")  # чужая заявка для вас «не существует»
    session.delete(request)
    session.commit()
