from datetime import datetime

from sqlalchemy import (
    Integer,
    String,
    ForeignKey,
    CheckConstraint,
    DateTime,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.models.base import Base


class ImportBatch(Base):

    __tablename__ = "import_batches"

    __table_args__ = (
        CheckConstraint(
            "total_records >= 0",
            name="ck_import_batches_total_records"
        ),
        CheckConstraint(
            "error_count >= 0",
            name="ck_import_batches_error_count"
        ),
        CheckConstraint(
            "error_count <= total_records",
            name="ck_import_batches_errors_not_exceed_total"
        ),
    )

    batch_id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        autoincrement=True
    )

    mission_id: Mapped[int] = mapped_column(
        ForeignKey("missions.mission_id"),
        nullable=False
    )

    uploaded_by: Mapped[int] = mapped_column(
        ForeignKey("system_users.user_id"),
        nullable=False
    )

    source_file_name: Mapped[str] = mapped_column(
        String(255),
        nullable=False
    )

    total_records: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=0
    )

    error_count: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=0
    )

    batch_status: Mapped[str] = mapped_column(
        String(50),
        nullable=False
    )

    imported_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now()
    )
