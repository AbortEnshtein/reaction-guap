from datetime import datetime
from sqlalchemy import String, func
from sqlalchemy import DateTime
from sqlalchemy.orm import Mapped, mapped_column
from fastapi_trainer.db import Base
from sqlalchemy import ForeignKey
import uuid

class User (Base):
    __tablename__ = "users"

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    name: Mapped[str] = mapped_column(String(50), unique=True)
    password_hash: Mapped[str]  

class UserCoockie (Base):
    __tablename__ = "coockies"
    value: Mapped[str] = mapped_column(primary_key=True)
    user_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"),index=True)
    expires: Mapped[datetime] = mapped_column(DateTime(timezone=True))
