from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.converters import inspiration_to_schema
from app.database import get_db
from app.models import Inspiration
from app.schemas import InspirationItem

router = APIRouter(prefix="/inspirations", tags=["inspirations"])


@router.get("", response_model=list[InspirationItem])
def list_inspirations(category: str | None = None, db: Session = Depends(get_db)):
    query = db.query(Inspiration)
    if category:
        query = query.filter(Inspiration.category == category)
    rows = query.order_by(Inspiration.used.desc()).all()
    return [inspiration_to_schema(row) for row in rows]


@router.get("/{inspiration_id}", response_model=InspirationItem)
def get_inspiration(inspiration_id: str, db: Session = Depends(get_db)):
    row = db.get(Inspiration, inspiration_id)
    if not row:
        from fastapi import HTTPException

        raise HTTPException(status_code=404, detail="灵感不存在")
    return inspiration_to_schema(row)
