"""Extensões partilhadas pela aplicação."""

from flask_migrate import Migrate
from flask_sqlalchemy import SQLAlchemy
from sqlalchemy.orm import DeclarativeBase


class ModeloBase(DeclarativeBase):
    """Base tipada para os modelos que serão introduzidos no marco B1."""


base_dados = SQLAlchemy(model_class=ModeloBase)
migracoes = Migrate()
