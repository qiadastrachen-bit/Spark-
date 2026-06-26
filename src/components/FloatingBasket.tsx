import { ShoppingBag, X, ArrowRight, Trash2 } from 'lucide-react';
import { useAppStore } from '../stores/useAppStore';
import { CATEGORY_COLORS, CATEGORY_LABELS } from '../stores/mockData';

export default function FloatingBasket() {
  const basket = useAppStore((s) => s.basket);
  const basketOpen = useAppStore((s) => s.basketOpen);
  const setBasketOpen = useAppStore((s) => s.setBasketOpen);
  const removeFromBasket = useAppStore((s) => s.removeFromBasket);
  const setActiveTab = useAppStore((s) => s.setActiveTab);

  const handleGoCreate = () => {
    setBasketOpen(false);
    setActiveTab('create');
  };

  return (
    <>
      {/* 悬浮按钮（收起时） */}
      {!basketOpen && basket.length > 0 && (
        <button
          onClick={() => setBasketOpen(true)}
          className="fixed bottom-24 lg:bottom-8 right-4 lg:right-8 z-50 flex items-center gap-2 px-4 py-3 rounded-full glass-card border-dy-cyan/30 shadow-lg shadow-dy-cyan/10 hover:shadow-dy-cyan/20 transition-all active:scale-95"
        >
          <div className="relative">
            <ShoppingBag size={18} className="text-dy-cyan" />
            <span className="absolute -top-2 -right-2 w-5 h-5 bg-dy-accent rounded-full text-[10px] font-bold flex items-center justify-center text-white ring-2 ring-dy-surface">
              {basket.length}
            </span>
          </div>
          <span className="text-sm font-bold text-dy-cyan hidden sm:block">灵感篮</span>
        </button>
      )}

      {/* 抽屉（展开时） */}
      {basketOpen && (
        <div className="fixed inset-0 z-[100] flex justify-center items-end lg:items-center p-4">
          {/* 遮罩 */}
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setBasketOpen(false)}
          />

          {/* 抽屉内容 */}
          <div className="relative w-full max-w-lg bg-dy-surface rounded-2xl border border-dy-border max-h-[80vh] flex flex-col shadow-2xl animate-slide-up">
            {/* 头部 */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-dy-border/50">
              <div className="flex items-center gap-2">
                <ShoppingBag size={20} className="text-dy-cyan" />
                <h2 className="text-lg font-bold">灵感篮</h2>
                <span className="text-sm text-dy-text-muted">({basket.length})</span>
              </div>
              <button
                onClick={() => setBasketOpen(false)}
                className="w-11 h-11 rounded-xl bg-white/5 flex items-center justify-center text-dy-text-muted hover:text-white transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            {/* 列表 */}
            <div className="flex-1 overflow-y-auto p-5 space-y-3 scroll-container">
              {basket.length === 0 ? (
                <div className="text-center py-16 text-dy-text-muted">
                  <ShoppingBag size={48} className="mx-auto mb-4 opacity-30" />
                  <p className="text-base">灵感篮是空的</p>
                  <p className="text-sm mt-2">去灵感池抽卡或浏览吧</p>
                </div>
              ) : (
                basket.map((item) => (
                  <div
                    key={item.id}
                    className="glass-card rounded-2xl p-5 flex items-start gap-4"
                  >
                    <div
                      className="w-4 h-4 rounded-full mt-1 shrink-0"
                      style={{ backgroundColor: CATEGORY_COLORS[item.category] }}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span
                          className="text-sm font-bold"
                          style={{ color: CATEGORY_COLORS[item.category] }}
                        >
                          {CATEGORY_LABELS[item.category]}
                        </span>
                      </div>
                      <h4 className="text-base font-bold text-white mt-1">{item.title}</h4>
                      <p className="text-sm text-dy-text-muted mt-2 line-clamp-2">{item.content}</p>
                    </div>
                    <button
                      onClick={() => removeFromBasket(item.id)}
                      className="shrink-0 w-11 h-11 rounded-xl bg-white/5 flex items-center justify-center text-dy-text-muted hover:text-dy-accent transition-colors"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* 底部操作 */}
            {basket.length > 0 && (
              <div className="p-5 border-t border-dy-border/50 bg-dy-card/50">
                <button
                  onClick={handleGoCreate}
                  className="w-full py-4 rounded-2xl btn-primary text-white font-bold text-lg flex items-center justify-center gap-3 active:scale-[0.98] transition-transform"
                >
                  去创作
                  <ArrowRight size={20} />
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
