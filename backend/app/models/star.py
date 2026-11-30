from decimal import Decimal

from sqlalchemy import (
    Integer,
    String,
    Numeric,
    UniqueConstraint,
    CheckConstraint
)
from sqlalchemy.orm import Mapped, mapped_column

from app.models.base import Base


class Star(Base):

    __tablename__ = "stars"

    __table_args__ = (
        UniqueConstraint(
            "catalog_name",
            "catalog_star_id",
            name="uq_stars_catalog_identifier"
        ),
        CheckConstraint(
            "stellar_temp IS NULL OR stellar_temp > 0",
            name="ck_stars_positive_temperature"
        ),
    )

    star_id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        autoincrement=True
    )

    catalog_name: Mapped[str] = mapped_column(
        String(50),
        nullable=False
    )

    catalog_star_id: Mapped[str] = mapped_column(
        String(100),
        nullable=False
    )

    star_name: Mapped[str | None] = mapped_column(
        String(255),
        nullable=True
    )

    stellar_temp: Mapped[Decimal | None] = mapped_column(
        Numeric(10, 2),
        nullable=True
    )
