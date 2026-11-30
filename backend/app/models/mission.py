
from sqlalchemy import Integer, String
from sqlalchemy.orm import Mapped, mapped_column

from app.models.base import Base


class Mission(Base):

    __tablename__ = "missions"

    mission_id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        autoincrement=True
    )

    mission_name: Mapped[str] = mapped_column(
        String(50),
        unique=True,
        nullable=False
    )
