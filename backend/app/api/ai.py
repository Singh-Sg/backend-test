from fastapi import APIRouter
from backend.app.models import schemas
from backend.services.ai_intake import smart_intake_adapter

router = APIRouter(prefix="/ai", tags=["AI"])

@router.post("/intake", response_model=schemas.SmartIntakeResponse)
def ai_smart_intake(intake: schemas.SmartIntake):
    """Fake Smart Intake adapter to suggest title and priority."""
    return smart_intake_adapter(intake.text)