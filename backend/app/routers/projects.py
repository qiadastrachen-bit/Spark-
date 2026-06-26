from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.config import settings
from app.converters import dt_now, nodes_to_db, project_to_draft, project_to_schema
from app.database import get_db
from app.models import Project
from app.schemas import Draft, ExportResponse, Project as ProjectSchema, ProjectCreate, ProjectUpdate
from app.services.points_service import get_user_state, require_points

router = APIRouter(prefix="/projects", tags=["projects"])


@router.get("", response_model=list[Draft])
def list_drafts(db: Session = Depends(get_db)):
    rows = (
        db.query(Project)
        .filter(Project.exported == True)
        .order_by(Project.updated_at.desc())
        .all()
    )
    return [project_to_draft(row) for row in rows]


@router.get("/{project_id}", response_model=ProjectSchema)
def get_project(project_id: str, db: Session = Depends(get_db)):
    row = db.get(Project, project_id)
    if not row:
        raise HTTPException(status_code=404, detail="项目不存在")
    return project_to_schema(row)


@router.post("", response_model=ProjectSchema)
def create_project(body: ProjectCreate, db: Session = Depends(get_db)):
    now = dt_now()
    row = Project(
        id=f"proj-{uuid4().hex[:12]}",
        title=body.title,
        mode=body.mode,
        picked_inspiration_ids=body.pickedInspirationIds,
        nodes=nodes_to_db(body.nodes),
        exported=False,
        created_at=now,
        updated_at=now,
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    return project_to_schema(row)


@router.put("/{project_id}", response_model=ProjectSchema)
def update_project(project_id: str, body: ProjectUpdate, db: Session = Depends(get_db)):
    row = db.get(Project, project_id)
    if not row:
        raise HTTPException(status_code=404, detail="项目不存在")
    if body.title is not None:
        row.title = body.title
    if body.nodes is not None:
        row.nodes = nodes_to_db(body.nodes)
    if body.pickedInspirationIds is not None:
        row.picked_inspiration_ids = body.pickedInspirationIds
    row.updated_at = dt_now()
    db.commit()
    db.refresh(row)
    return project_to_schema(row)


@router.post("/{project_id}/export", response_model=ExportResponse)
def export_project(project_id: str, db: Session = Depends(get_db)):
    row = db.get(Project, project_id)
    if not row:
        raise HTTPException(status_code=404, detail="项目不存在")
    balance = require_points(db, settings.cost_export, "完整链式导出")
    row.exported = True
    row.updated_at = dt_now()
    db.commit()
    db.refresh(row)
    return ExportResponse(draft=project_to_draft(row), points=balance)
