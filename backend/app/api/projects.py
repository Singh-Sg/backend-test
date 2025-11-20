from fastapi import APIRouter, Depends, status, HTTPException
from sqlalchemy.orm import Session
from typing import List

from backend.app.core.database import get_db
from backend.app.models import schemas
from backend.services.repository import TaskRepository

router = APIRouter(prefix="/projects", tags=["Projects"])

@router.get("/", response_model=List[schemas.ProjectRead])
def get_all_projects(db: Session = Depends(get_db)):
    """Fetch all projects."""
    repo = TaskRepository(db)
    return repo.get_projects()

@router.post("/", response_model=schemas.ProjectRead, status_code=status.HTTP_201_CREATED)
def create_project(project: schemas.ProjectCreate, db: Session = Depends(get_db)):
    """Create a new project."""
    repo = TaskRepository(db)
    return repo.create_project(project)
