
# Use Python 3.11 slim
FROM python:3.11-slim

WORKDIR /app

# Install system deps for psycopg2 (if using Postgres)
RUN apt-get update && apt-get install -y gcc libpq-dev && rm -rf /var/lib/apt/lists/*

# Copy requirements and install
COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy backend code
COPY backend/ ./backend

# Set environment variables
ENV PYTHONPATH=/app
ENV DATABASE_URL=postgresql://task_user:task_pass@postgres:5432/tasks_db

# Run FastAPI
CMD ["uvicorn", "backend.app.main:app", "--host", "0.0.0.0", "--port", "8000"]
