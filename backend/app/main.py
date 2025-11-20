from fastapi import FastAPI
from contextlib import asynccontextmanager
from backend.app.core.config import settings
from backend.app.core.database import Base, engine, SessionLocal
from backend.app.models import orm
from backend.app.api import ai, projects, tasks

# --- Database Initialization and Seeding ---

def create_db_and_tables():
    """Create tables and apply migrations (simple ORM approach)."""
    Base.metadata.create_all(bind=engine)

def seed_db():
    """Seed initial data if the database is empty."""
    db = SessionLocal()
    try:
        if db.query(orm.ProjectORM).count() == 0:
            print("Seeding initial data...")
            project1 = orm.ProjectORM(name="App Launch Marketing")
            project2 = orm.ProjectORM(name="Backend Refactor")
            
            db.add_all([project1, project2])
            db.flush() # Ensure IDs are generated
            
            task1 = orm.TaskORM(project_id=project1.id, title="Design ad creatives urgent task", priority="high", status="todo")
            task2 = orm.TaskORM(project_id=project1.id, title="Setup GA tracking", priority="low", status="in_progress")
            task3 = orm.TaskORM(project_id=project2.id, title="Implement new user auth soon", priority="medium", status="done")
            
            db.add_all([task1, task2, task3])
            db.commit()
            print("Seeding complete.")
    except Exception as e:
        db.rollback()
        print(f"Seeding failed: {e}")
    finally:
        db.close()

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup and shutdown events."""
    print("Application Startup: Creating DB and Seeding.")
    create_db_and_tables()
    seed_db()
    yield
    print("Application Shutdown.")


# --- FastAPI Application ---

app = FastAPI(
    title=settings.project_name,
    version="1.0.0",
    lifespan=lifespan
)

# --- Include Routers ---
# Note: tasks router must come first to correctly register the /projects/{id}/tasks path
app.include_router(tasks.router, prefix=settings.api_prefix) 
app.include_router(projects.router, prefix=settings.api_prefix)
app.include_router(ai.router, prefix=settings.api_prefix)

# Root Endpoint
@app.get("/")
def read_root():
    return {"message": "Welcome to the Smart Task Tracker API"}