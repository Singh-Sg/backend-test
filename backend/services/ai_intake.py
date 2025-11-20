from backend.app.models import schemas

def smart_intake_adapter(text: str) -> schemas.SmartIntakeResponse:
    """
    FAKE Smart Intake Adapter (Deterministic Function).
    Analyzes input text and determines task title and priority.
    """
    
    # --- Priority Logic ---
    text_lower = text.lower()
    if "urgent" in text_lower or "asap" in text_lower:
        priority = schemas.Priority.high
    elif "soon" in text_lower or "by tomorrow" in text_lower:
        priority = schemas.Priority.medium
    else:
        priority = schemas.Priority.low
        
    # --- Title Extraction Logic ---
    # Extract the first 6 words of the input text
    words = text.split()
    title_words = words[:6]
    title = " ".join(title_words)
    
    # Limit title length for safety
    if len(title) > 255:
        title = title[:252] + "..."

    return schemas.SmartIntakeResponse(
        title=title,
        priority=priority
    )