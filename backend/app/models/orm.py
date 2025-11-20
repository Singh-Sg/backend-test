import datetime
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from backend.app.core.database import Base

class ProjectORM(Base):
    """ORM model for the 'projects' table."""
    __tablename__ = "projects"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True, nullable=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow, nullable=False)

    tasks = relationship("TaskORM", back_populates="project")

class TaskORM(Base):
    """ORM model for the 'tasks' table."""
    __tablename__ = "tasks"

    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=False)
    title = Column(String, index=True, nullable=False)
    priority = Column(String, index=True, default="low", nullable=False) # low, medium, high
    status = Column(String, index=True, default="todo", nullable=False) # todo, in_progress, done
    created_at = Column(DateTime, default=datetime.datetime.utcnow, nullable=False)

    project = relationship("ProjectORM", back_populates="tasks")