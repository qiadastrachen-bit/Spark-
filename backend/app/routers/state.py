from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.converters import inspiration_to_schema
from app.database import get_db
from app.models import Inspiration
from app.schemas import BasketState, InspirationItem, SettingsResponse, SettingsUpdate
from app.services.points_service import get_user_state

router = APIRouter(tags=["state"])


@router.get("/basket", response_model=BasketState)
def get_basket(db: Session = Depends(get_db)):
    user = get_user_state(db)
    basket_data = user.basket or []
    items = [InspirationItem(**item) for item in basket_data]
    return BasketState(basket=items)


@router.put("/basket", response_model=BasketState)
def update_basket(body: BasketState, db: Session = Depends(get_db)):
    user = get_user_state(db)
    user.basket = [item.model_dump() for item in body.basket]
    db.commit()
    return body


@router.get("/settings", response_model=SettingsResponse)
def get_settings(db: Session = Depends(get_db)):
    user = get_user_state(db)
    return SettingsResponse(
        useRealAI=user.use_real_ai,
        hasApiKey=bool(user.api_key or ""),
        apiBaseUrl=user.api_base_url,
    )


@router.put("/settings", response_model=SettingsResponse)
def update_settings(body: SettingsUpdate, db: Session = Depends(get_db)):
    user = get_user_state(db)
    if body.useRealAI is not None:
        user.use_real_ai = body.useRealAI
    if body.apiKey is not None:
        user.api_key = body.apiKey.strip() or None
    if body.apiBaseUrl is not None:
        user.api_base_url = body.apiBaseUrl.strip() or None
    db.commit()
    return SettingsResponse(
        useRealAI=user.use_real_ai,
        hasApiKey=bool(user.api_key or ""),
        apiBaseUrl=user.api_base_url,
    )
