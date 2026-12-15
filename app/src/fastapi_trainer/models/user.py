import enum
import uuid
from datetime import datetime

from sqlalchemy import DateTime, Enum, ForeignKey, String
from sqlalchemy.orm import Mapped, mapped_column

from fastapi_trainer.db import Base


class UserRole(enum.StrEnum):
    user = "user"
    moderator = "moderator"
    admin = "admin"
    
class User (Base):
    __tablename__ = "users"

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    name: Mapped[str] = mapped_column(String(50), unique=True)
    password_hash: Mapped[str]  
    role: Mapped[UserRole] = mapped_column(
        Enum(UserRole, native_enum=False, length=20),
        default=UserRole.user,
        server_default=UserRole.user.value,
    )

class UserCoockie (Base):
    __tablename__ = "coockies"
    value: Mapped[str] = mapped_column(primary_key=True)
    user_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"),index=True)
    expires: Mapped[datetime] = mapped_column(DateTime(timezone=True))

class UserRequest (Base):
    __tablename__ = "requests"
    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column()
    date: Mapped[str]
    subject: Mapped[str]
    description: Mapped[str]
    status: Mapped[str]
    who_accepted: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id", ondelete="SET NULL"),index=True, nullable=True)