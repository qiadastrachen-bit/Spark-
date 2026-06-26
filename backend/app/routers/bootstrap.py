from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.converters import inspiration_to_schema, project_to_draft, project_to_schema
from app.database import get_db
from app.models import Inspiration, Project
from app.schemas import BootstrapResponse, InspirationItem, SettingsResponse
from app.services.points_service import get_user_state, list_transactions

router = APIRouter(tags=["bootstrap"])


@router.get("/bootstrap", response_model=BootstrapResponse)
def bootstrap(db: Session = Depends(get_db)):
    user = get_user_state(db)
    inspirations = [
        inspiration_to_schema(row)
        for row in db.query(Inspiration).order_by(Inspiration.used.desc()).all()
    ]
    drafts = [
        project_to_draft(row)
        for row in db.query(Project)
        .filter(Project.exported == True)
        .order_by(Project.updated_at.desc())
        .all()
    ]
    basket = [InspirationItem(**item) for item in (user.basket or [])]
    active = (
        db.query(Project)
        .filter(Project.exported == False)
        .order_by(Project.updated_at.desc())
        .first()
    )
    return BootstrapResponse(
        points=user.points,
        transactions=list_transactions(db),
        inspirations=inspirations,
        drafts=drafts,
        basket=basket,
        settings=SettingsResponse(
            useRealAI=user.use_real_ai,
            hasApiKey=bool(user.api_key or ""),
            apiBaseUrl=user.api_base_url,
        ),
        currentProject=project_to_schema(active) if active else None,
    )
