# 抖音评论抓取 · 用户证据工具

## 快速开始

```powershell
cd "D:\小陈总无限公司\面试\准备\小满摘星计划——笔试\tools\douyin_comment_crawler"
pip install -r requirements.txt
playwright install chromium
```

1. 编辑 `video_urls.txt`，每行一个视频链接（5 个即可）
2. 抓取（**推荐带界面，便于登录**）：

```powershell
python scrape_comments.py --headed --max 80
```

3. 分析：

```powershell
python analyze_comments.py
```

产出在 `output/`：
- `comments_raw.csv` — 原始评论
- `用户证据_评论分析.csv` — **可直接作附件1**（含类型+思考）
- `comment_analysis_summary.json` — 占比与结论（可贴进正文）
- `top_keywords.txt` — 特征词

---

## 若爬虫抓不到（很常见）

抖音反爬 + 需登录。按优先级：

### 方案 A：headed + 登录
```powershell
python scrape_comments.py --headed
```
浏览器弹出后 **手动登录抖音**，再自动刷新评论。

### 方案 B：手动粘贴（最稳）
1. 复制高赞评论到 `comments_manual.txt`（每行一条）
2. `python analyze_comments.py`

### 方案 C：截图 + CSV
截图贴附件；`用户证据_评论分析.csv` 里保留「评论原话+思考」。

---

## 注意

- 仅用于 **课程/机会验证** 证据收集
- 勿高频爬取；正式产品应对接 **创作者平台 API**
- 页面改版会导致选择器失效 → 用手动模式兜底

## 正文可引用一句（来自 summary.json）

> 基于 N 条评论，续集/玩梗/剧情/代入类占比 X% → 支持开拍前结构编排痛点假设。
