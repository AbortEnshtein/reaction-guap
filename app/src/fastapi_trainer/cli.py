import argparse

from sqlalchemy import select

from fastapi_trainer.db import SessionLocal
from fastapi_trainer.models.user import User, UserRole


def main() -> None:
    parser = argparse.ArgumentParser(description="Назначить роль пользователю")
    parser.add_argument("name", help="имя пользователя")
    parser.add_argument("role", choices=[r.value for r in UserRole])
    args = parser.parse_args()

    with SessionLocal() as session:
        user = session.scalar(select(User).where(User.name == args.name))
        if user is None:
            raise SystemExit(f"Пользователь {args.name!r} не найден")
        user.role = UserRole(args.role)
        session.commit()
        print(f"{user.name}: роль теперь {user.role}")


if __name__ == "__main__":
    main()
