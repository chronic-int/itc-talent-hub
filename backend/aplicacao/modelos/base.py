"""Tipos e campos comuns aos modelos relacionais."""

from datetime import datetime, timezone

from sqlalchemy import BigInteger, DateTime, Integer, func
from sqlalchemy.orm import Mapped, mapped_column


TIPO_ID = BigInteger().with_variant(Integer, "sqlite")
OPCOES_TABELA = {
    "mysql_charset": "utf8mb4",
    "mysql_collate": "utf8mb4_unicode_ci",
}


def agora_utc() -> datetime:
    return datetime.now(timezone.utc)


class MarcacaoTemporal:
    """Acrescenta criação e actualização em UTC."""

    criado_em: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=agora_utc,
        server_default=func.now(),
    )
    actualizado_em: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=agora_utc,
        onupdate=agora_utc,
        server_default=func.now(),
    )
