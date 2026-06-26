#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
抖音视频评论抓取 + 汇总分析（本地运行）

主方案：Playwright 模拟浏览器（需本机安装 Chromium）
备选：将评论复制到 comments_manual.txt 后仅运行 analyze_comments.py

用法：
  pip install -r requirements.txt
  playwright install chromium
  python scrape_comments.py
  python analyze_comments.py
"""

from __future__ import annotations

import argparse
import csv
import json
import re
import time
from dataclasses import dataclass, asdict
from datetime import datetime
from pathlib import Path
from typing import Iterable
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parent
URLS_FILE = ROOT / "video_urls.txt"
OUT_DIR = ROOT / "output"
RAW_CSV = OUT_DIR / "comments_raw.csv"


@dataclass
class CommentRecord:
    video_url: str
    video_id: str
    author: str
    text: str
    likes: str
    scraped_at: str


def read_urls(path: Path) -> list[str]:
    if not path.exists():
        return []
    urls: list[str] = []
    for line in path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        urls.append(line)
    return urls


def extract_video_id(url: str) -> str:
    m = re.search(r"/video/(\d+)", url)
    if m:
        return m.group(1)
    return urlparse(url).path.replace("/", "") or "unknown"


def scrape_with_playwright(urls: list[str], max_per_video: int, headless: bool) -> list[CommentRecord]:
    try:
        from playwright.sync_api import sync_playwright
    except ImportError as e:
        raise SystemExit(
            "未安装 playwright。请运行：\n  pip install playwright\n  playwright install chromium"
        ) from e

    records: list[CommentRecord] = []
    now = datetime.now().isoformat(timespec="seconds")

    # 常见选择器（抖音前端会变，失败请看 README 手动模式）
    SELECTORS = [
        "[data-e2e='comment-item']",
        "div[class*='CommentItem']",
        "div[class*='comment-item']",
    ]
    TEXT_SELECTORS = ["[data-e2e='comment-level-1']", "span", "p"]
    AUTHOR_SELECTORS = ["[data-e2e='comment-username']", "a", "span[class*='name']"]
    LIKE_SELECTORS = ["[data-e2e='comment-like-count']", "span[class*='like']"]

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=headless)
        context = browser.new_context(
            locale="zh-CN",
            user_agent=(
                "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
                "AppleWebKit/537.36 (KHTML, like Gecko) "
                "Chrome/120.0.0.0 Safari/537.36"
            ),
            viewport={"width": 1280, "height": 900},
        )
        page = context.new_page()

        for url in urls:
            video_id = extract_video_id(url)
            print(f"\n>>> 打开: {url} (id={video_id})")
            try:
                page.goto(url, wait_until="domcontentloaded", timeout=60000)
                page.wait_for_timeout(3000)

                # 尝试关闭登录弹窗（不保证成功）
                for sel in ["button:has-text('暂不')", "div[class*='close']", "[aria-label='Close']"]:
                    try:
                        loc = page.locator(sel).first
                        if loc.is_visible(timeout=1500):
                            loc.click()
                            page.wait_for_timeout(500)
                    except Exception:
                        pass

                # 滚到评论区
                for _ in range(3):
                    page.mouse.wheel(0, 1200)
                    page.wait_for_timeout(800)

                # 点击「评论」tab（若有）
                for sel in ["[data-e2e='comment-tab']", "span:has-text('评论')", "div:has-text('评论')"]:
                    try:
                        tab = page.locator(sel).first
                        if tab.is_visible(timeout=2000):
                            tab.click()
                            page.wait_for_timeout(1500)
                            break
                    except Exception:
                        pass

                # 在评论区内滚动加载
                comment_items = None
                for sel in SELECTORS:
                    loc = page.locator(sel)
                    if loc.count() > 0:
                        comment_items = loc
                        print(f"    使用选择器: {sel}，初始 {loc.count()} 条")
                        break

                if comment_items is None:
                    print("    ⚠ 未匹配到评论节点。建议：1) 非 headless 登录  2) 改用手动导入")
                    continue

                seen_text: set[str] = set()
                stagnant = 0
                while len(seen_text) < max_per_video and stagnant < 8:
                    count_before = len(seen_text)
                    n = comment_items.count()
                    for i in range(min(n, max_per_video * 2)):
                        item = comment_items.nth(i)
                        try:
                            text = ""
                            for ts in TEXT_SELECTORS:
                                tloc = item.locator(ts)
                                if tloc.count() > 0:
                                    text = (tloc.first.inner_text() or "").strip()
                                    if len(text) >= 2:
                                        break
                            if not text:
                                text = (item.inner_text() or "").strip()
                            if not text or text in seen_text:
                                continue

                            author = ""
                            for aus in AUTHOR_SELECTORS:
                                aloc = item.locator(aus)
                                if aloc.count() > 0:
                                    author = (aloc.first.inner_text() or "").strip()
                                    if author:
                                        break

                            likes = ""
                            for ls in LIKE_SELECTORS:
                                lloc = item.locator(ls)
                                if lloc.count() > 0:
                                    likes = (lloc.first.inner_text() or "").strip()
                                    if likes:
                                        break

                            seen_text.add(text)
                            records.append(
                                CommentRecord(
                                    video_url=url,
                                    video_id=video_id,
                                    author=author,
                                    text=text,
                                    likes=likes,
                                    scraped_at=now,
                                )
                            )
                            if len(seen_text) >= max_per_video:
                                break
                        except Exception:
                            continue

                    page.mouse.wheel(0, 1400)
                    page.wait_for_timeout(1200)
                    if len(seen_text) == count_before:
                        stagnant += 1
                    else:
                        stagnant = 0

                print(f"    抓取 {sum(1 for r in records if r.video_id == video_id)} 条")

            except Exception as e:
                print(f"    ✗ 失败: {e}")

        if not headless:
            print("\n非 headless 模式：若评论为空，请在浏览器内手动登录后再运行。")
            time.sleep(2)
        browser.close()

    return records


def save_csv(records: Iterable[CommentRecord], path: Path) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    rows = list(records)
    with path.open("w", encoding="utf-8-sig", newline="") as f:
        w = csv.DictWriter(
            f,
            fieldnames=["video_url", "video_id", "author", "text", "likes", "scraped_at"],
        )
        w.writeheader()
        for r in rows:
            w.writerow(asdict(r))
    print(f"\n已保存 {len(rows)} 条 -> {path}")


def main() -> None:
    parser = argparse.ArgumentParser(description="抖音视频评论抓取")
    parser.add_argument("--urls", type=str, default=str(URLS_FILE), help="链接列表文件")
    parser.add_argument("--max", type=int, default=80, help="每个视频最多抓取条数")
    parser.add_argument("--headed", action="store_true", help="显示浏览器（推荐：便于登录）")
    parser.add_argument("--out", type=str, default=str(RAW_CSV), help="输出 CSV")
    args = parser.parse_args()

    urls = read_urls(Path(args.urls))
    if not urls:
        raise SystemExit(
            f"请先在 {args.urls} 中填入视频链接（每行一个）\n"
            f"或使用手动模式：编辑 comments_manual.txt 后运行 analyze_comments.py"
        )

    records = scrape_with_playwright(urls, max_per_video=args.max, headless=not args.headed)
    if not records:
        raise SystemExit(
            "未抓到评论。请尝试：python scrape_comments.py --headed\n"
            "或改用手动导入，见 README.md"
        )
    save_csv(records, Path(args.out))


if __name__ == "__main__":
    main()
