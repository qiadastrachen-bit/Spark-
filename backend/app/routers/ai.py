from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas import (
    CommentParseRequest,
    CommentParseResponse,
    PlotToChainRequest,
    PlotToChainResponse,
    SparkGuideRequest,
    SparkGuideResponse,
)
from app.services.ai_service import AIService
from app.services.points_service import get_user_state, require_points
from app.config import settings

router = APIRouter(prefix="/ai", tags=["ai"])


def _ai_service(db: Session) -> AIService:
    user = get_user_state(db)
    return AIService(user.use_real_ai, user.api_key, user.api_base_url)


@router.post("/spark-guide", response_model=SparkGuideResponse)
async def spark_guide(body: SparkGuideRequest, db: Session = Depends(get_db)):
    balance = get_user_state(db).points
    if not body.chatHistory and not body.userMessage:
        require_points(db, settings.cost_spark_guide, "思维导图引导")

    service = _ai_service(db)
    message, should_generate, nodes = await service.spark_guide(
        body.spark,
        body.chatHistory,
        body.userMessage,
        body.basketItems,
    )
    balance = get_user_state(db).points
    return SparkGuideResponse(
        message=message,
        shouldGenerateNodes=should_generate,
        nodes=nodes,
        points=balance,
    )


@router.post("/plot-to-chain", response_model=PlotToChainResponse)
async def plot_to_chain(body: PlotToChainRequest, db: Session = Depends(get_db)):
    require_points(db, settings.cost_plot_organize, "剧情链式整理")
    service = _ai_service(db)
    nodes = await service.plot_to_chain(body.plotText, body.basketItems)
    balance = get_user_state(db).points
    return PlotToChainResponse(nodes=nodes, points=balance)


@router.post("/comment-parse", response_model=CommentParseResponse)
async def comment_parse(body: CommentParseRequest, db: Session = Depends(get_db)):
    service = _ai_service(db)
    categories, total = await service.comment_parse(body.videoUrl)
    return CommentParseResponse(categories=categories, totalComments=total)
