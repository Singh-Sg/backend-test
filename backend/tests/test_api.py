import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from backend.app.main import app, get_db
from backend.app.core.database import Base
from backend.app.models import orm

# --- Setup for Test Database ---

# Use an in-memory SQLite database for testing
SQLALCHEMY_DATABASE_URL = "sqlite:///:memory:"

engine = create_engine(
    SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False}
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

@pytest.fixture(scope="module")
def setup_db():
    """Setup and teardown the database for testing."""
    Base.metadata.create_all(bind=engine)
    yield
    Base.metadata.drop_all(bind=engine)

def override_get_db():
    """Override the database dependency to use the test session."""
    try:
        db = TestingSessionLocal()
        yield db
    finally:
        db.close()

# Override dependency
app.dependency_overrides[get_db] = override_get_db
client = TestClient(app)

# --- Fixtures for Seeding Test Data ---

@pytest.fixture
def seeded_data(setup_db):
    """Seed initial data for tests."""
    db = TestingSessionLocal()
    # Create Project
    project = orm.ProjectORM(name="Test Project Alpha")
    db.add(project)
    db.commit()
    db.refresh(project)
    
    # Create Task
    task = orm.TaskORM(project_id=project.id, title="Initial Task", priority="low", status="todo")
    db.add(task)
    db.commit()
    db.refresh(task)
    
    yield project.id, task.id
    
    # Clean up
    db.query(orm.TaskORM).delete()
    db.query(orm.ProjectORM).delete()
    db.commit()
    db.close()

# --- Tests ---

def test_ai_intake_happy_path():
    """
    Test the Smart Intake endpoint to ensure deterministic logic is correct (Happy Path).
    Rule: 'urgent' -> high priority. Title: first 6 words.
    """
    test_text = "I need to complete this urgent task today for the big client, please do it ASAP."
    
    response = client.post("/api/ai/intake", json={"text": test_text})
    
    assert response.status_code == 200
    data = response.json()
    
    assert data["priority"] == "high"
    assert data["title"] == "I need to complete this urgent task" # First 6 words

def test_create_and_update_task_happy_path(seeded_data):
    """
    Test creating a project, creating a task, and updating a task's status (Happy Path).
    """
    project_id, _ = seeded_data
    
    # 1. Create a new task
    new_task_data = {
        "title": "A new task to be started",
        "priority": "medium",
        "status": "todo"
    }
    response_create = client.post(f"/api/projects/{project_id}/tasks", json=new_task_data)
    assert response_create.status_code == 201
    created_task = response_create.json()
    created_task_id = created_task["id"]
    assert created_task["title"] == "A new task to be started"
    
    # 2. Update the task status to done
    update_data = {"status": "done"}
    response_update = client.patch(f"/api/tasks/{created_task_id}", json=update_data)
    assert response_update.status_code == 200
    updated_task = response_update.json()
    assert updated_task["status"] == "done"
    assert updated_task["title"] == "A new task to be started" # Title unchanged

def test_update_task_error_path():
    """
    Test updating a task that does not exist (Error Path).
    """
    non_existent_id = 99999
    update_data = {"status": "done"}
    
    response = client.patch(f"/api/tasks/{non_existent_id}", json=update_data)
    
    assert response.status_code == 404
    assert "Task not found" in response.json()["detail"]