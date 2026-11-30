from decimal import Decimal

from sqlalchemy import (
    Integer,
    String,
    Numeric,
    Boolean,
    UniqueConstraint,
    CheckConstraint,
    Index,
    text,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.models.base import Base


class ModelVersion(Base):

    __tablename__ = "model_versions"

    __table_args__ = (
        UniqueConstraint(
            "model_name",
            "version",
            name="uq_model_versions_name_version"
        ),
        CheckConstraint(
            "macro_f1 IS NULL OR (macro_f1 >= 0 AND macro_f1 <= 1)",
            name="ck_model_versions_macro_f1"
        ),
        Index(
            "uq_model_versions_one_active",
            "is_active",
            unique=True,
            postgresql_where=text("is_active = TRUE")
        ),
    )

    model_id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        autoincrement=True
    )

    model_name: Mapped[str] = mapped_column(
        String(100),
        nullable=False
    )

    version: Mapped[str] = mapped_column(
        String(50),
        nullable=False
    )

    macro_f1: Mapped[Decimal | None] = mapped_column(
        Numeric(5, 4),
        nullable=True
    )

    is_active: Mapped[bool] = mapped_column(
        Boolean,
        nullable=False,
        default=False
    )
