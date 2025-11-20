# Smart Task Tracker — Project Documentation

## 1. Project Overview

**Smart Task Tracker** is a task management application designed with a **FastAPI (Python)** backend and a **Next.js (TypeScript)** frontend. The system includes a modular backend, a mock AI intake system, and a base layer abstracted via a repository pattern.

**Current Status:**
- Backend: Fully functional, including database integration and Smart Intake features.
- Frontend: Not functional, but all planned implementation approaches are documented.

**Purpose:**  
The system allows users to create projects and tasks, with the Smart Intake system automatically suggesting task titles and priorities based on natural language input.

---

## 2. Architecture

The project follows a classic **Client-Server architecture** with clear separation of concerns.

### 2.1 Backend (FastAPI)

The backend handles all business logic, data persistence, and API endpoints.

**Components:**

- **API Layer (`backend/app/api`)**  
  - Defines endpoints and handles HTTP requests/responses.  
  - Performs input validation and serialization using Pydantic schemas.  
  - Examples: `/tasks` endpoints for creating, reading, updating, and deleting tasks.

- **Service Layer (`backend/services`)**  
  - `TaskRepository`: Implements the repository pattern to abstract database operations. Supports DB-agnostic access for future database changes.  
  - `AI Intake (ai_intake.py)`: Implements deterministic rules to simulate a simple LLM for Smart Intake.

- **Data Layer (`backend/app/models`)**  
  - **SQLAlchemy Models**: Map Python objects to database tables.  
  - **Pydantic Schemas**: Define data contracts for request/response objects.

- **Database (PostgreSQL)**  
  - Managed using Docker Compose.  
  - Accessible on `localhost:5432` with credentials:  
    - User: `user`  
    - Password: `password`  
    - Database: `tasks_db`

**Key Features Implemented in Backend:**
- Task creation and retrieval.
- Smart Intake suggestions for task title and priority.
- DB-agnostic repository pattern for scalable data access.
- Unit tests for API endpoints (`backend/tests/test_api.py`).

---

### 2.2 Frontend (Next.js) — Planned

**Status:** Currently commented out.

**Planned Components:**
- **TaskCreator.tsx**
  - Form component for task creation.
  - Integrates with Smart Intake logic to prefill title and priority.
  - Shows prefilled indicator when Smart Intake is applied.
  - Handles submission to backend via API client.

- **Project Dashboard**
  - Lists projects and tasks.
  - Provides filters and search functionality.

- **API Proxy**
  - Catch-all route (`/pages/api/[[...path]].ts`) routes frontend API calls to backend.
  - Simplifies CORS handling and deployment.

- **Styling**
  - Tailwind CSS for utility-first styling.
  - Simple, responsive UI for rapid development.

**Frontend Implementation Notes:**
- `TaskCreator.tsx` currently not functional.
- Select dropdown for priority is planned to use enum values: `low`, `medium`, `high`.
- Planned user notifications include toast messages for errors or success, instead of console logs.

---

## 3. AI Smart Intake Logic

The Smart Intake feature simulates a simple LLM:

| Output Field | Rule |
|--------------|------|
| Priority     | Text containing "urgent" or "ASAP" → high<br>Text containing "soon" or "by tomorrow" → medium<br>Otherwise → low |
| Title        | Extracts first six words from input text |

**Implementation:**  
Located in `backend/services/ai_intake.py` as a deterministic function. Ensures predictable outputs without requiring a real LLM.

---

## 4. Backend Usage

**Running Backend:**
```bash
docker compose up --build backend postgres
“# backend-test”
