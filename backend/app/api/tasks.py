# backend/app/api/tasks.py

from fastapi import APIRouter, Depends, status, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional

from backend.app.core.database import get_db
from backend.app.models import schemas
from backend.services.repository import TaskRepository

router = APIRouter(tags=["Tasks"])


# ---------------------------------------------------------
# GET /projects/{project_id}/tasks
# ---------------------------------------------------------
@router.get("/projects/{project_id}/tasks", response_model=List[schemas.TaskRead])
def get_tasks_for_project(
    project_id: int,
    status: Optional[schemas.TaskStatus] = Query(None),
    db: Session = Depends(get_db)
):
    """Fetch tasks for a project, optionally filtered by status."""
    repo = TaskRepository(db)
    return repo.get_tasks_by_project(project_id, status)


# ---------------------------------------------------------
# POST /projects/{project_id}/tasks
# ---------------------------------------------------------
@router.post("/projects/{project_id}/tasks", response_model=schemas.TaskRead, status_code=status.HTTP_201_CREATED)
def create_task_in_project(
    project_id: int,
    task: schemas.TaskCreate,
    db: Session = Depends(get_db)
):
    """Create a new task in a project."""
    repo = TaskRepository(db)
    return repo.create_task(project_id, task)


# ---------------------------------------------------------
# PATCH /tasks/{task_id}
# ---------------------------------------------------------
@router.patch("/tasks/{task_id}", response_model=schemas.TaskRead)
def update_task(
    task_id: int,
    task_in: schemas.TaskUpdate,
    db: Session = Depends(get_db)
):
    """Update a task's details."""
    repo = TaskRepository(db)
    updated_task = repo.update_task(task_id, task_in)
    if not updated_task:
        raise HTTPException(status_code=404, detail="Task not found")
    return updated_task
