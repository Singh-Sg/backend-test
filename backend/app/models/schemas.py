from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
from enum import Enum

# --- Enums ---

class Priority(str, Enum):
    low = "low"
    medium = "medium"
    high = "high"

class TaskStatus(str, Enum):
    todo = "todo"
    in_progress = "in_progress"
    done = "done"

# --- Base Models ---

class ProjectBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)

class TaskBase(BaseModel):
    title: str = Field(..., min_length=1, max_length=255)
    priority: Priority = Field(default=Priority.low)
    status: TaskStatus = Field(default=TaskStatus.todo)

# --- Create Models (Request Body) ---

class ProjectCreate(ProjectBase):
    pass

class TaskCreate(TaskBase):
    pass

class SmartIntake(BaseModel):
    text: str = Field(..., min_length=1)

# --- Update Models (Request Body) ---

class TaskUpdate(BaseModel):
    title: Optional[str] = None
    priority: Optional[Priority] = None
    status: Optional[TaskStatus] = None

# --- Read Models (Response Body) ---

class ProjectRead(ProjectBase):
    id: int
    created_at: datetime
    
    class Config:
        from_attributes = True

class TaskRead(TaskBase):
    id: int
    project_id: int
    created_at: datetime

    class Config:
        from_attributes = True

# --- AI Response Model ---

class SmartIntakeResponse(BaseModel):
    title: str
    priority: Priority