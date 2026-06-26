from datetime import datetime

from sqlalchemy.orm import Session

from app.database import Base, engine, SessionLocal
from app.models import Inspiration, PointsTransaction, Project, UserState
from app.config import settings
from app.seed_data import DRAFT_SEED, INSPIRATION_SEED


def init_db() -> None:
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        _seed_if_empty(db)
    finally:
        db.close()


def _seed_if_empty(db: Session) -> None:
    if db.query(Inspiration).count() == 0:
        for item in INSPIRATION_SEED:
            db.add(
                Inspiration(
                    id=item["id"],
                    category=item["category"],
                    title=item["title"],
                    content=item["content"],
                    tags=item.get("tags", []),
                    source=item.get("source"),
                    used=item.get("used", 0),
                )
            )

    user = db.get(UserState, "demo")
    if not user:
        user = UserState(id="demo", points=settings.initial_points, basket=[])
        db.add(user)
        db.flush()
        db.add(
            PointsTransaction(
                id="tx-init",
                amount=settings.initial_points,
                reason="初始赠送",
                timestamp=datetime.utcnow(),
            )
        )

    if db.query(Project).count() == 0:
        for draft in DRAFT_SEED:
            now = datetime.utcnow()
            db.add(
                Project(
                    id=draft["id"],
                    title=draft["title"],
                    mode="plot",
                    picked_inspiration_ids=[],
                    nodes=draft["nodes"],
                    exported=True,
                    created_at=now,
                    updated_at=now,
                )
            )

    db.commit()
