from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field


InspirationCategory = Literal["comment", "topic", "structure", "shot", "music", "hook"]
ProjectMode = Literal["spark", "plot"]
ChatRole = Literal["user", "assistant"]
ChatType = Literal["question", "suggestion", "recommendation"]


class InspirationItem(BaseModel):
    id: str
    category: InspirationCategory
    title: str
    content: str
    tags: list[str] = Field(default_factory=list)
    source: str | None = None
    used: int | None = None


class ChainNode(BaseModel):
    id: str
    section: str
    script: str = ""
    laughPoints: list[str] = Field(default_factory=list)
    discussHooks: list[str] = Field(default_factory=list)
    musicList: list[str] = Field(default_factory=list)
    performances: list[str] = Field(default_factory=list)
    shotNotesList: list[str] = Field(default_factory=list)
    compliance: str | None = None


class Project(BaseModel):
    id: str
    title: str
    mode: ProjectMode
    pickedInspirationIds: list[str] = Field(default_factory=list)
    nodes: list[ChainNode] = Field(default_factory=list)
    createdAt: int
    updatedAt: int
    exported: bool = False


class Draft(BaseModel):
    id: str
    title: str
    preview: str
    updatedAt: int
    nodeCount: int
    nodes: list[ChainNode] = Field(default_factory=list)


class PointsTransaction(BaseModel):
    id: str
    amount: int
    reason: str
    timestamp: int


class ChatMessage(BaseModel):
    id: str
    role: ChatRole
    content: str
    type: ChatType | None = None
    recommendations: list[InspirationItem] | None = None


class PointsBalance(BaseModel):
    points: int
    transactions: list[PointsTransaction]


class BasketState(BaseModel):
    basket: list[InspirationItem]


class SettingsResponse(BaseModel):
    useRealAI: bool
    hasApiKey: bool
    apiBaseUrl: str | None = None


class SettingsUpdate(BaseModel):
    useRealAI: bool | None = None
    apiKey: str | None = None
    apiBaseUrl: str | None = None


class DrawRequest(BaseModel):
    category: InspirationCategory | None = None


class DrawResponse(BaseModel):
    card: InspirationItem
    points: int


class PointsActionResponse(BaseModel):
    success: bool
    points: int
    transaction: PointsTransaction | None = None
    error: str | None = None


class ProjectCreate(BaseModel):
    title: str
    mode: ProjectMode
    pickedInspirationIds: list[str] = Field(default_factory=list)
    nodes: list[ChainNode] = Field(default_factory=list)


class ProjectUpdate(BaseModel):
    title: str | None = None
    nodes: list[ChainNode] | None = None
    pickedInspirationIds: list[str] | None = None


class SparkGuideRequest(BaseModel):
    spark: str
    chatHistory: list[ChatMessage] = Field(default_factory=list)
    basketItems: list[InspirationItem] = Field(default_factory=list)
    userMessage: str | None = None


class SparkGuideResponse(BaseModel):
    message: ChatMessage
    shouldGenerateNodes: bool = False
    nodes: list[ChainNode] | None = None
    points: int


class PlotToChainRequest(BaseModel):
    plotText: str
    basketItems: list[InspirationItem] = Field(default_factory=list)


class PlotToChainResponse(BaseModel):
    nodes: list[ChainNode]
    points: int


class CommentParseRequest(BaseModel):
    videoUrl: str


class CommentCategory(BaseModel):
    label: str
    count: int
    examples: list[str]
    suggestion: str


class CommentParseResponse(BaseModel):
    categories: list[CommentCategory]
    totalComments: int


class ExportResponse(BaseModel):
    draft: Draft
    points: int


class BootstrapResponse(BaseModel):
    points: int
    transactions: list[PointsTransaction]
    inspirations: list[InspirationItem]
    drafts: list[Draft]
    basket: list[InspirationItem]
    settings: SettingsResponse
    currentProject: Project | None = None


class ApiError(BaseModel):
    detail: str
