from fastapi import Cookie, Depends, HTTPException
from fastapi_trainer.db import SessionDep
from fastapi_trainer.models.user import User, UserCoockie, UserRole
from fastapi_trainer.security import hash_token
from fastapi_trainer.deps import get_current_user
from typing import Annotated
from fastapi_trainer.models.user import UserRequest
from fastapi import Cookie, Depends, HTTPException
from fastapi import APIRouter

router = APIRouter(
    prefix="/mentors",
    tags=["mentors"],
)


@router.post("/create_request")
def create_request(
    date: str,
    subject: str,
    description: str,
    session: SessionDep,
    token: Annotated[str | None, Cookie(alias="session")] = None,
):
    user = get_current_user(session, token)
    user_request = UserRequest(
        user_id=user.id,
        date=date,
        subject=subject,
        description=description,
        status="pending",
        who_accepted=None,
    )
    session.add(user_request)
    session.commit()
    return {"message": "Request created"}

@router.get("/get_requests")
def get_requests(
    count:int,
    session: SessionDep,
    token: Annotated[str | None, Cookie(alias="session")] = None,
):
    user = get_current_user(session, token)
    requests = session.query(UserRequest).limit(count).all()
    return requests

@router.post("/accept_request")
def accept_request(
    request_id: str,
    session: SessionDep,
    token: Annotated[str | None, Cookie(alias="session")] = None,
):
    user = get_current_user(session, token)
    user_request = session.query(UserRequest).filter_by(id=request_id).first()
    if not user_request:
        raise HTTPException(status_code=404, detail="Request not found")
    user_request.status = "accepted"
    user_request.who_accepted = user.id
    session.commit()
    return {"message": "Request accepted"}

@router.get("/get_my_requests")
def get_my_requests(
    session: SessionDep,
    token: Annotated[str | None, Cookie(alias="session")] = None,
):
    user = get_current_user(session, token)
    requests = session.query(UserRequest).filter_by(user_id=user.id).all()
    return requests



@router.post("/confirm_requests")
def confirm_requests(
    request_id: str,
    session: SessionDep,
    token: Annotated[str | None, Cookie(alias="session")] = None,
):
    user = get_current_user(session, token)
    user_request = session.query(UserRequest).filter_by(id=request_id).first()
    if not user_request:
        raise HTTPException(status_code=404, detail="Request not found")
    user_request.status = "confirmed"
    session.commit()
    return {"message": "Request confirmed"}


@router.put("/reject_requests")
def reject_requests(
    request_id: str,
    description: str,
    session: SessionDep,
    token: Annotated[str | None, Cookie(alias="session")] = None,
):
    user = get_current_user(session, token)
    user_request = session.query(UserRequest).filter_by(id=request_id).first()
    if not user_request:
        raise HTTPException(status_code=404, detail="Request not found")
    user_request.status = "rejected"
    user_request.description = description
    session.commit()
    return {"message": "Request rejected"}

@router.delete("/delete_requests")
def delete_requests(
    request_id: str,
    session: SessionDep,
    token: Annotated[str | None, Cookie(alias="session")] = None,
):
    user = get_current_user(session, token)
    user_request = session.query(UserRequest).filter_by(id=request_id).first()
    if not user_request:
        raise HTTPException(status_code=404, detail="Request not found")
    if user_request.user_id != user.id and user.role != UserRole.admin:
        raise HTTPException(status_code=403, detail="Not authorized to delete this request")
    session.delete(user_request)
    session.commit()
    return {"message": "Request deleted"}
