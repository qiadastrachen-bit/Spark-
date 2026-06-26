from datetime import datetime

from app.models import Inspiration, Project
from app.schemas import ChainNode, Draft, InspirationItem, Project as ProjectSchema


def inspiration_to_schema(row: Inspiration) -> InspirationItem:
    return InspirationItem(
        id=row.id,
        category=row.category,
        title=row.title,
        content=row.content,
        tags=row.tags or [],
        source=row.source,
        used=row.used,
    )


def project_to_schema(row: Project) -> ProjectSchema:
    nodes = [ChainNode(**n) for n in (row.nodes or [])]
    return ProjectSchema(
        id=row.id,
        title=row.title,
        mode=row.mode,
        pickedInspirationIds=row.picked_inspiration_ids or [],
        nodes=nodes,
        createdAt=int(row.created_at.timestamp() * 1000),
        updatedAt=int(row.updated_at.timestamp() * 1000),
        exported=row.exported,
    )


def project_to_draft(row: Project) -> Draft:
    nodes = [ChainNode(**n) for n in (row.nodes or [])]
    preview_source = nodes[0].script if nodes else row.title
    preview = preview_source[:120] + ("..." if len(preview_source) > 120 else "")
    return Draft(
        id=row.id,
        title=row.title,
        preview=preview,
        updatedAt=int(row.updated_at.timestamp() * 1000),
        nodeCount=len(nodes),
        nodes=nodes,
    )


def nodes_to_db(nodes: list[ChainNode]) -> list[dict]:
    return [n.model_dump() for n in nodes]


def dt_now() -> datetime:
    return datetime.utcnow()
