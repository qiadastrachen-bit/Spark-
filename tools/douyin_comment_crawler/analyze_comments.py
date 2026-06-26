#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
评论汇总分析：分类 + 特征词 + 证据表

输入（任选其一）：
  output/comments_raw.csv     ← scrape_comments.py 产出
  comments_manual.txt         ← 手动粘贴，每行一条评论

输出：
  output/comment_analysis_summary.json
  output/用户证据_评论分析.csv
  output/top_keywords.txt
"""

from __future__ import annotations

import csv
import json
import re
from collections import Counter
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent
OUT_DIR = ROOT / "output"
RAW_CSV = OUT_DIR / "comments_raw.csv"
MANUAL_TXT = ROOT / "comments_manual.txt"

# 分类规则（可改）
CATEGORY_RULES: list[tuple[str, list[str]]] = [
    ("续集期待", ["续集", "下期", "更新", "催更", "坐等", "后续", "第二季", "下一集"]),
    ("玩梗复读", ["哈哈哈", "笑死", "绝了", "心眼子", "6", "绷不住", "复读", "梗"]),
    ("剧情讨论", ["剧情", "反转", "角色", "关系", "CP", "站", "结局", "铺垫"]),
    ("代入共鸣", ["真实", "像我", "同款", "经历", "共鸣", "代入", "本人", "我们"]),
    ("吐槽质量", ["水", "尴尬", "无聊", "不如", "掉价", "尬", "划水"]),
    ("创作建议", ["拍", "建议", "可以", "要是", "希望", "求", "教程", "怎么"]),
]

STOPWORDS = set(
    "的 了 是 在 我 有 和 就 不 人 都 一 一个 上 也 很 到 说 要 去 你 会 着 没有 看 好 自己 这".split()
)


def load_comments() -> list[dict]:
    if RAW_CSV.exists():
        with RAW_CSV.open(encoding="utf-8-sig") as f:
            return list(csv.DictReader(f))
    if MANUAL_TXT.exists():
        lines = [
            ln.strip()
            for ln in MANUAL_TXT.read_text(encoding="utf-8").splitlines()
            if ln.strip() and not ln.strip().startswith("#")
        ]
        return [{"video_id": "manual", "author": "", "text": t, "likes": ""} for t in lines]
    raise SystemExit(f"找不到输入：{RAW_CSV} 或 {MANUAL_TXT}")


def classify(text: str) -> str:
    for cat, kws in CATEGORY_RULES:
        if any(k in text for k in kws):
            return cat
    return "其他"


def tokenize(texts: list[str]) -> Counter:
    try:
        import jieba
    except ImportError:
        # 无 jieba 时按字频粗算
        c: Counter = Counter()
        for t in texts:
            for ch in re.findall(r"[\u4e00-\u9fff]{2,}", t):
                if ch not in STOPWORDS:
                    c[ch] += 1
        return c

    c = Counter()
    for t in texts:
        for w in jieba.lcut(t):
            w = w.strip()
            if len(w) < 2 or w in STOPWORDS:
                continue
            if re.fullmatch(r"[\W_]+", w):
                continue
            c[w] += 1
    return c


def insight_for_category(cat: str) -> str:
    mapping = {
        "续集期待": "观众对系列 continuity 与结构延续有明确需求→支持系列/链式脚本",
        "玩梗复读": "可复制的梗点与金句位→脚本需标注「复读位/笑点」",
        "剧情讨论": "关系与反转是讨论中心→结构编排是内容核心",
        "代入共鸣": "需预留代入点（尤其校园/职场）→节点应含「可对照现实」设计",
        "吐槽质量": "扑街时评论指向「水/尴尬」→开拍前结构验证有价值",
        "创作建议": "观众会教博主怎么拍→评论可作灵感输入（与产品评论解析模块一致）",
        "其他": "杂项互动，需人工抽检",
    }
    return mapping.get(cat, "")


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    rows = load_comments()
    texts = [r.get("text", "") or "" for r in rows]

    cat_counts: Counter = Counter()
    evidence_rows: list[dict] = []

    for r in rows:
        text = (r.get("text") or "").strip()
        if not text:
            continue
        cat = classify(text)
        cat_counts[cat] += 1
        evidence_rows.append(
            {
                "video_id": r.get("video_id", ""),
                "评论原话": text,
                "类型": cat,
                "点赞": r.get("likes", ""),
                "我的思考": insight_for_category(cat),
                "关联痛点环节": "定结构·编排" if cat in {"续集期待", "剧情讨论", "创作建议"} else "加梗/讨论钩子",
            }
        )

    total = sum(cat_counts.values()) or 1
    cat_pct = {k: round(v / total * 100, 1) for k, v in cat_counts.most_common()}

    keywords = tokenize(texts).most_common(30)

    summary = {
        "generated_at": datetime.now().isoformat(timespec="seconds"),
        "total_comments": total,
        "category_counts": dict(cat_counts),
        "category_percent": cat_pct,
        "top_keywords": keywords[:20],
        "conclusion": (
            f"共分析 {total} 条评论；高频类型为 "
            + "、".join(f"{k}({v}%)" for k, v in list(cat_pct.items())[:4])
            + "。支持假设：观众消费结构与关系，开拍前「编排」是创作链关键摩擦点。"
        ),
    }

    (OUT_DIR / "comment_analysis_summary.json").write_text(
        json.dumps(summary, ensure_ascii=False, indent=2), encoding="utf-8"
    )

    with (OUT_DIR / "用户证据_评论分析.csv").open("w", encoding="utf-8-sig", newline="") as f:
        w = csv.DictWriter(
            f,
            fieldnames=["video_id", "评论原话", "类型", "点赞", "我的思考", "关联痛点环节"],
        )
        w.writeheader()
        w.writerows(evidence_rows)

    (OUT_DIR / "top_keywords.txt").write_text(
        "\n".join(f"{w}\t{c}" for w, c in keywords), encoding="utf-8"
    )

    print(json.dumps(summary, ensure_ascii=False, indent=2))
    print(f"\n已写出：\n  {OUT_DIR / '用户证据_评论分析.csv'}\n  {OUT_DIR / 'comment_analysis_summary.json'}")


if __name__ == "__main__":
    main()
