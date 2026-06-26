import random
from uuid import uuid4

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.config import settings
from app.converters import inspiration_to_schema
from app.database import get_db
from app.models import Inspiration
from app.schemas import DrawRequest, DrawResponse, PointsActionResponse
from app.services.points_service import add_points, deduct_points, get_user_state, list_transactions
from app.services.points_service import transaction_to_schema
from app.schemas import PointsBalance, PointsTransaction

router = APIRouter(prefix="/points", tags=["points"])


@router.get("", response_model=PointsBalance)
def get_points(db: Session = Depends(get_db)):
    user = get_user_state(db)
    return PointsBalance(points=user.points, transactions=list_transactions(db))


@router.post("/recharge", response_model=PointsActionResponse)
def recharge(db: Session = Depends(get_db)):
    balance, tx = add_points(db, settings.demo_recharge_amount, "Demo充值")
    return PointsActionResponse(success=True, points=balance, transaction=tx)


@router.post("/draw", response_model=DrawResponse)
def draw_card(body: DrawRequest, db: Session = Depends(get_db)):
    ok, balance, _ = deduct_points(db, settings.cost_draw, "灵感抽卡")
    if not ok:
        from fastapi import HTTPException

        raise HTTPException(status_code=400, detail="星尘不足")

    query = db.query(Inspiration)
    if body.category:
        query = query.filter(Inspiration.category == body.category)
    pool = query.all()
    if not pool:
        from fastapi import HTTPException

        raise HTTPException(status_code=404, detail="该类别暂无灵感")
    card = random.choice(pool)
    card.used = (card.used or 0) + 1
    db.commit()
    db.refresh(card)
    return DrawResponse(card=inspiration_to_schema(card), points=balance)
