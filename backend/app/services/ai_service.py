import json
from uuid import uuid4

import httpx

from app.config import settings
from app.schemas import ChainNode, ChatMessage, CommentCategory, InspirationItem


def _node_id() -> str:
    return f"node-{uuid4().hex[:8]}"


def _default_chain(spark: str) -> list[ChainNode]:
    theme = spark.strip()[:40] or "你的火花"
    return [
        ChainNode(
            id=_node_id(),
            section="开场钩子",
            script=f"（固定中景）用平静语气说出与「{theme}」相关的离谱开场白，最后一句突然压低声音制造反差。",
            laughPoints=["平静语气 + 离谱内容的反差"],
            discussHooks=["\"你有没有遇到过类似的事？\""],
            musicList=["轻快流行 0.8x 变调，营造吐槽氛围"],
            performances=["前半段面无表情，后半段瞪眼+手势夸张"],
            shotNotesList=["开场中景 → 关键词落点时快速推脸特写"],
        ),
        ChainNode(
            id=_node_id(),
            section="冲突升级",
            script=f"分饰两个角色或切换两个场景，围绕「{theme}」把矛盾推到观众能共情的程度。",
            laughPoints=["同一人的双面反差，或身份错位"],
            discussHooks=["\"你更站哪一边？\""],
            musicList=["BPM 120+ 电子节奏，台词密集时加速"],
            performances=["分饰：左边缩肩嘀咕，右边自信挑眉"],
            shotNotesList=["分屏或快速跳切，用门框/物品分割两个世界"],
        ),
        ChainNode(
            id=_node_id(),
            section="高潮反转",
            script="在观众以为结局已定的时候，用一条消息/一句话/一个动作完成反转。",
            laughPoints=["反转再反转：预期被彻底推翻"],
            discussHooks=["\"如果是你，你会怎么办？\""],
            musicList=["突然切断 BGM，只剩环境音 2-3 秒后爆笑音效"],
            performances=["定格 2 秒 → 崩溃/狂笑/呆滞三选一"],
            shotNotesList=["消息特写与表情特写快速切换"],
        ),
        ChainNode(
            id=_node_id(),
            section="留钩结尾",
            script=f"用一句没说完的话或「下期预告」把「{theme}」推到更荒诞的层级，黑屏留字。",
            laughPoints=["把荒诞推向极致，语无伦次制造喜剧"],
            discussHooks=["\"所以你最后到底怎么办？\"催更弹幕"],
            musicList=["怀旧金曲加速版 + 复古滤镜"],
            performances=["瘫→坐起→语无伦次→定格直视镜头"],
            shotNotesList=["最后一帧黑屏 + 白字下期预告"],
        ),
    ]


def mock_spark_welcome(spark: str) -> ChatMessage:
    return ChatMessage(
        id=f"msg-{uuid4().hex[:8]}",
        role="assistant",
        content=(
            f"好的，你的火花是「{spark.strip()}」。我来帮你展开成可拍脚本。"
            "首先想确认：这个设定下，你想突出哪种情绪？比如「荒诞搞笑」「扎心共鸣」「爽文反转」？"
        ),
        type="question",
    )


def mock_spark_reply(spark: str, user_message: str, turn: int) -> ChatMessage:
    if turn <= 1:
        content = (
            f"明白了。基于「{spark.strip()}」和你的回答「{user_message.strip()}」，"
            "下一个关键：观众第一眼应该代入哪个角色？本人、旁观者，还是被整的那个人？"
        )
        msg_type = "question"
    else:
        content = (
            "信息够了。我已经按 60 秒四段式生成了链式脚本——每段含笑点、分镜、配乐和演绎要点。"
            "你可以逐段滑动编辑，满意后导出完整脚本到草稿。"
        )
        msg_type = "suggestion"

    return ChatMessage(
        id=f"msg-{uuid4().hex[:8]}",
        role="assistant",
        content=content,
        type=msg_type,
    )


def mock_comment_parse(video_url: str) -> tuple[list[CommentCategory], int]:
    url_hint = video_url.strip() or "未知链接"
    categories = [
        CommentCategory(
            label="共鸣吐槽",
            count=128,
            examples=["演我精神状态", "太真实了", "这不就是我吗"],
            suggestion="可设计分饰多人格/多角色，让观众自选代入对象",
        ),
        CommentCategory(
            label="催更系列",
            count=89,
            examples=["求后续！！", "蹲第二期", "别停啊"],
            suggestion="结尾留钩 + 固定系列名，强化连续剧感",
        ),
        CommentCategory(
            label="演技认可",
            count=56,
            examples=["第二个不像演的", "演技炸裂", "眼神绝了"],
            suggestion="某一角色逐渐「失控」比全程夸张更有张力",
        ),
        CommentCategory(
            label="剧情讨论",
            count=42,
            examples=["如果是你怎么办", "逻辑漏洞？", "伏笔在哪"],
            suggestion="讨论钩子写进链式节点 discussHooks 字段",
        ),
    ]
    total = sum(c.count for c in categories) + 31
    if "相亲" in url_hint or "老板" in url_hint:
        categories[0].count += 20
    return categories, total


class AIService:
    def __init__(self, use_real: bool, api_key: str | None, api_base_url: str | None):
        self.use_real = use_real
        self.api_key = api_key or settings.openai_api_key
        self.api_base_url = (api_base_url or settings.openai_base_url).rstrip("/")

    def _can_use_real(self) -> bool:
        return self.use_real and bool(self.api_key)

    async def _chat_completion(self, system: str, user: str) -> str:
        async with httpx.AsyncClient(timeout=settings.ai_timeout) as client:
            response = await client.post(
                f"{self.api_base_url}/chat/completions",
                headers={
                    "Authorization": f"Bearer {self.api_key}",
                    "Content-Type": "application/json",
                },
                json={
                    "model": settings.ai_model,
                    "temperature": 0.7,
                    "response_format": {"type": "json_object"},
                    "messages": [
                        {"role": "system", "content": system},
                        {"role": "user", "content": user},
                    ],
                },
            )
            response.raise_for_status()
            data = response.json()
            return data["choices"][0]["message"]["content"]

    async def spark_guide(
        self,
        spark: str,
        chat_history: list[ChatMessage],
        user_message: str | None,
        basket_items: list[InspirationItem],
    ) -> tuple[ChatMessage, bool, list[ChainNode] | None]:
        user_turns = sum(1 for m in chat_history if m.role == "user")
        if user_message:
            user_turns += 1

        if not self._can_use_real():
            if not chat_history and not user_message:
                return mock_spark_welcome(spark), False, None

            last_user_msg = user_message or next(
                (m.content for m in reversed(chat_history) if m.role == "user"),
                spark,
            )

            if user_turns >= 2:
                nodes = _default_chain(spark)
                if basket_items:
                    nodes[0].discussHooks.insert(0, f"融入灵感：{basket_items[0].title}")
                reply = mock_spark_reply(spark, last_user_msg, user_turns)
                return reply, True, nodes

            reply = mock_spark_reply(spark, last_user_msg, max(user_turns, 1))
            return reply, False, None

        basket_hint = ", ".join(i.title for i in basket_items[:3])
        system = (
            "你是短视频剧情创作助手。用 JSON 回复，格式："
            '{"content":"...", "type":"question|suggestion", "shouldGenerateNodes":bool, '
            '"nodes":[{"section":"...", "script":"...", "laughPoints":["..."], '
            '"discussHooks":["..."], "musicList":["..."], "performances":["..."], '
            '"shotNotesList":["..."]}]}. '
            "nodes 仅在 shouldGenerateNodes=true 时返回，4段：开场钩子、冲突升级、高潮反转、留钩结尾。"
        )
        user_payload = json.dumps(
            {
                "spark": spark,
                "basket": basket_hint,
                "history": [{"role": m.role, "content": m.content} for m in chat_history],
                "userMessage": user_message,
            },
            ensure_ascii=False,
        )
        raw = await self._chat_completion(system, user_payload)
        data = json.loads(raw)
        message = ChatMessage(
            id=f"msg-{uuid4().hex[:8]}",
            role="assistant",
            content=data.get("content", ""),
            type=data.get("type", "suggestion"),
        )
        nodes = None
        if data.get("shouldGenerateNodes") and data.get("nodes"):
            nodes = [
                ChainNode(
                    id=_node_id(),
                    section=n.get("section", "段落"),
                    script=n.get("script", ""),
                    laughPoints=n.get("laughPoints", []),
                    discussHooks=n.get("discussHooks", []),
                    musicList=n.get("musicList", []),
                    performances=n.get("performances", []),
                    shotNotesList=n.get("shotNotesList", []),
                    compliance=n.get("compliance"),
                )
                for n in data["nodes"]
            ]
        return message, bool(data.get("shouldGenerateNodes")), nodes

    async def plot_to_chain(
        self,
        plot_text: str,
        basket_items: list[InspirationItem],
    ) -> list[ChainNode]:
        if not self._can_use_real():
            nodes = _default_chain(plot_text[:30])
            if len(plot_text) > 80:
                nodes[0].script = plot_text[:200] + ("..." if len(plot_text) > 200 else "")
            if basket_items:
                nodes[1].laughPoints.append(f"参考灵感：{basket_items[0].title}")
            return nodes

        system = (
            "将剧情文本拆成链式拍摄节点 JSON："
            '{"nodes":[{"section":"...", "script":"...", "laughPoints":["..."], '
            '"discussHooks":["..."], "musicList":["..."], "performances":["..."], '
            '"shotNotesList":["..."]}]}. 至少3段，适合60秒短视频。'
        )
        raw = await self._chat_completion(system, plot_text)
        data = json.loads(raw)
        return [
            ChainNode(
                id=_node_id(),
                section=n.get("section", "段落"),
                script=n.get("script", ""),
                laughPoints=n.get("laughPoints", []),
                discussHooks=n.get("discussHooks", []),
                musicList=n.get("musicList", []),
                performances=n.get("performances", []),
                shotNotesList=n.get("shotNotesList", []),
                compliance=n.get("compliance"),
            )
            for n in data.get("nodes", [])
        ]

    async def comment_parse(self, video_url: str) -> tuple[list[CommentCategory], int]:
        if not self._can_use_real():
            return mock_comment_parse(video_url)

        system = (
            "模拟抖音视频评论分类 JSON："
            '{"categories":[{"label":"...", "count":int, "examples":["..."], "suggestion":"..."}], '
            '"totalComments":int}. 4类左右。'
        )
        raw = await self._chat_completion(system, f"视频链接：{video_url}")
        data = json.loads(raw)
        categories = [
            CommentCategory(
                label=c["label"],
                count=c["count"],
                examples=c.get("examples", []),
                suggestion=c.get("suggestion", ""),
            )
            for c in data.get("categories", [])
        ]
        return categories, int(data.get("totalComments", 0))
