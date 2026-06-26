import { useState } from 'react';
import { Link2, ChevronDown, ChevronUp, Loader2, MessageSquare } from 'lucide-react';
import { api, CommentCategory } from '../services/api';
import { mockCommentParse } from '../stores/offlineDemo';
import { useAppStore } from '../stores/useAppStore';

export default function CommentParsePanel() {
  const [open, setOpen] = useState(false);
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<CommentCategory[]>([]);
  const [total, setTotal] = useState(0);
  const apiOnline = useAppStore((s) => s.apiOnline);
  const addToBasket = useAppStore((s) => s.addToBasket);

  const handleParse = async () => {
    if (!url.trim()) return;
    setLoading(true);
    try {
      const res = apiOnline
        ? await api.commentParse(url.trim())
        : mockCommentParse(url.trim());
      setCategories(res.categories);
      setTotal(res.totalComments);
      setOpen(true);
    } catch {
      const res = mockCommentParse(url.trim());
      setCategories(res.categories);
      setTotal(res.totalComments);
      setOpen(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-card rounded-3xl overflow-hidden">
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between px-6 py-5 hover:bg-white/5 transition-colors"
      >
        <div className="flex items-center gap-3">
          <MessageSquare size={20} className="text-dy-cyan" />
          <span className="text-base font-semibold">评论解析</span>
          <span className="text-sm text-dy-text-muted">输入视频链接，AI 分类评论用法</span>
        </div>
        {open ? <ChevronUp size={20} className="text-dy-text-muted" /> : <ChevronDown size={20} className="text-dy-text-muted" />}
      </button>

      {open && (
        <div className="px-6 pb-6 space-y-4 border-t border-white/5">
          <div className="flex gap-3 mt-4">
            <div className="flex-1 flex items-center gap-3 bg-white/5 rounded-2xl border border-white/10 px-4 py-2">
              <Link2 size={18} className="text-dy-text-muted shrink-0" />
              <input
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="粘贴抖音视频链接或关键词..."
                className="flex-1 bg-transparent text-white text-base outline-none placeholder:text-dy-text-muted"
              />
            </div>
            <button
              onClick={handleParse}
              disabled={loading || !url.trim()}
              className="btn-primary px-6 py-3 text-base flex items-center gap-2 disabled:opacity-40"
            >
              {loading ? <Loader2 size={18} className="animate-spin" /> : null}
              解析
            </button>
          </div>

          {categories.length > 0 && (
            <div className="space-y-3">
              <p className="text-sm text-dy-text-muted">共模拟 {total} 条评论 · 4 类分类</p>
              {categories.map((cat) => (
                <div key={cat.label} className="rounded-2xl bg-white/5 border border-white/10 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-base font-semibold text-white">{cat.label}</span>
                    <span className="text-sm text-dy-cyan">{cat.count} 条</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {cat.examples.map((ex) => (
                      <span key={ex} className="text-sm px-3 py-1 rounded-full bg-white/10 text-dy-text-secondary">
                        {ex}
                      </span>
                    ))}
                  </div>
                  <p className="text-sm text-dy-text-muted">{cat.suggestion}</p>
                  <button
                    onClick={() =>
                      addToBasket({
                        id: `comment-${cat.label}`,
                        category: 'comment',
                        title: cat.label,
                        content: cat.suggestion,
                        tags: cat.examples.slice(0, 3),
                      })
                    }
                    className="text-sm text-dy-accent hover:text-white transition-colors"
                  >
                    + 收入灵感篮
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
