from pydantic_settings import BaseSettings
from dotenv import load_dotenv
import os

# Load environment variables from .env file
load_dotenv()

class Settings(BaseSettings):
    """
    Application settings loaded from environment variables.
    """

    # >>> Update with your actual postgres credentials <<<
    database_url: str = os.getenv("DATABASE_URL")

    project_name: str = "Smart Task Tracker API"
    api_prefix: str = "/api"

settings = Settings()
