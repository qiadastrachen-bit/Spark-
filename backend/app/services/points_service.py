from datetime import datetime
from uuid import uuid4

from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.config import settings
from app.models import PointsTransaction, UserState
from app.schemas import PointsTransaction as PointsTransactionSchema


def get_user_state(db: Session) -> UserState:
    user = db.get(UserState, "demo")
    if not user:
        user = UserState(id="demo", points=settings.initial_points, basket=[])
        db.add(user)
        db.commit()
        db.refresh(user)
    return user


def transaction_to_schema(tx: PointsTransaction) -> PointsTransactionSchema:
    return PointsTransactionSchema(
        id=tx.id,
        amount=tx.amount,
        reason=tx.reason,
        timestamp=int(tx.timestamp.timestamp() * 1000),
    )


def deduct_points(db: Session, amount: int, reason: str) -> tuple[bool, int, PointsTransactionSchema | None]:
    user = get_user_state(db)
    if user.points < amount:
        return False, user.points, None

    user.points -= amount
    tx = PointsTransaction(
        id=f"tx-{uuid4().hex[:12]}",
        amount=-amount,
        reason=reason,
        timestamp=datetime.utcnow(),
    )
    db.add(tx)
    user.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(tx)
    return True, user.points, transaction_to_schema(tx)


def add_points(db: Session, amount: int, reason: str) -> tuple[int, PointsTransactionSchema]:
    user = get_user_state(db)
    user.points += amount
    tx = PointsTransaction(
        id=f"tx-{uuid4().hex[:12]}",
        amount=amount,
        reason=reason,
        timestamp=datetime.utcnow(),
    )
    db.add(tx)
    user.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(tx)
    return user.points, transaction_to_schema(tx)


def list_transactions(db: Session, limit: int = 50) -> list[PointsTransactionSchema]:
    rows = (
        db.query(PointsTransaction)
        .order_by(PointsTransaction.timestamp.desc())
        .limit(limit)
        .all()
    )
    return [transaction_to_schema(row) for row in rows]


def require_points(db: Session, amount: int, reason: str) -> int:
    ok, balance, _ = deduct_points(db, amount, reason)
    if not ok:
        raise HTTPException(status_code=400, detail=f"星尘不足，需要 {amount}，当前 {balance}")
    return balance
