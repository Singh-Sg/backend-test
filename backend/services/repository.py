from sqlalchemy.orm import Session
from backend.app.models import orm, schemas
from typing import List, Optional

class TaskRepository:
    """
    A DB-agnostic repository layer for all CRUD operations on Projects and Tasks.
    """
    def __init__(self, db: Session):
        self.db = db

    # --- Project Operations ---

    def create_project(self, project: schemas.ProjectCreate) -> orm.ProjectORM:
        db_project = orm.ProjectORM(**project.model_dump())
        self.db.add(db_project)
        self.db.commit()
        self.db.refresh(db_project)
        return db_project

    def get_projects(self) -> List[orm.ProjectORM]:
        return self.db.query(orm.ProjectORM).all()

    # --- Task Operations ---

    def create_task(self, project_id: int, task: schemas.TaskCreate) -> orm.TaskORM:
        db_task = orm.TaskORM(
            **task.model_dump(),
            project_id=project_id
        )
        self.db.add(db_task)
        self.db.commit()
        self.db.refresh(db_task)
        return db_task

    def get_tasks_by_project(self, project_id: int, status: Optional[schemas.TaskStatus] = None) -> List[orm.TaskORM]:
        query = self.db.query(orm.TaskORM).filter(orm.TaskORM.project_id == project_id)
        if status:
            query = query.filter(orm.TaskORM.status == status.value)
        
        # Ensure project exists (optional but good practice)
        if not self.db.query(orm.ProjectORM).filter(orm.ProjectORM.id == project_id).first():
            return [] # Or raise an exception, but empty list is fine for 'not found tasks'
            
        return query.all()

    def get_task_by_id(self, task_id: int) -> Optional[orm.TaskORM]:
        return self.db.query(orm.TaskORM).filter(orm.TaskORM.id == task_id).first()

    def update_task(self, task_id: int, task_in: schemas.TaskUpdate) -> Optional[orm.TaskORM]:
        db_task = self.get_task_by_id(task_id)
        if not db_task:
            return None

        update_data = task_in.model_dump(exclude_unset=True)
        for key, value in update_data.items():
            setattr(db_task, key, value)

        self.db.add(db_task)
        self.db.commit()
        self.db.refresh(db_task)
        return db_task