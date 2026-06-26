import { Star, Sparkles, ShoppingBag, ChevronRight, Hash } from 'lucide-react';
import { useAppStore } from '../stores/useAppStore';
import { InspirationItem, InspirationCategory } from '../types';
import { CATEGORY_LABELS, CATEGORY_COLORS } from '../stores/mockData';

interface InspirationCardProps {
  item: InspirationItem;
  showActions?: boolean;
  compact?: boolean;
  index?: number;
}

export default function InspirationCard({ item, showActions = true, compact = false, index }: InspirationCardProps) {
  const isInBasket = useAppStore((s) => s.isInBasket(item.id));
  const addToBasket = useAppStore((s) => s.addToBasket);
  const removeFromBasket = useAppStore((s) => s.removeFromBasket);
  const categoryColor = CATEGORY_COLORS[item.category];
  const categoryLabel = CATEGORY_LABELS[item.category];

  if (compact) {
    return (
      <div className="glass-card rounded-2xl p-5 flex items-start gap-4 hover:border-white/10 transition-all">
        <div
          className="w-4 h-4 rounded-full mt-1.5 shrink-0"
          style={{ backgroundColor: categoryColor }}
        />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-base font-semibold" style={{ color: categoryColor }}>
              {categoryLabel}
            </span>
            {item.used && (
              <span className="text-sm text-dy-text-muted">{item.used} 次使用</span>
            )}
          </div>
          <h4 className="text-lg font-semibold text-white truncate">{item.title}</h4>
        </div>
        {showActions && (
          <button
            onClick={() => isInBasket ? removeFromBasket(item.id) : addToBasket(item)}
            className={`shrink-0 w-11 h-11 rounded-xl flex items-center justify-center transition-all ${
              isInBasket
                ? 'bg-dy-cyan/10 text-dy-cyan border border-dy-cyan/20'
                : 'bg-white/5 text-dy-text-muted border border-white/5 hover:text-white hover:bg-white/10'
            }`}
          >
            {isInBasket ? <ShoppingBag size={20} /> : <ChevronRight size={20} />}
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="glass-card rounded-2xl p-7 hover:border-white/10 transition-all group overflow-hidden relative">
      {/* 序号徽章 */}
      {index !== undefined && (
        <div className="absolute top-5 right-5 text-base font-bold text-dy-text-muted/40">
          #{String(index + 1).padStart(2, '0')}
        </div>
      )}

      {/* 类别标签 */}
      <div className="flex items-center gap-3 mb-5">
        <div
          className="px-4 py-2 rounded-full text-sm font-bold uppercase tracking-wider"
          style={{
            backgroundColor: `${categoryColor}15`,
            color: categoryColor,
            border: `1px solid ${categoryColor}25`,
          }}
        >
          {categoryLabel}
        </div>
        {item.used && (
          <div className="flex items-center gap-2 text-sm text-dy-text-muted">
            <Sparkles size={16} />
            <span>{item.used} 次使用</span>
          </div>
        )}
      </div>

      {/* 标题 */}
      <h3 className="text-2xl font-bold text-white mb-4 leading-tight group-hover:text-dy-accent transition-colors">
        {item.title}
      </h3>

      {/* 内容 */}
      <p className="text-lg text-dy-text-secondary leading-relaxed mb-6">
        {item.content}
      </p>

      {/* 标签 */}
      {item.tags && item.tags.length > 0 && (
        <div className="flex flex-wrap gap-3 mb-7">
          {item.tags.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-white/5 text-dy-text-muted border border-white/5"
            >
              <Hash size={12} />
              {tag}
            </span>
          ))}
        </div>
      )}

      {/* 操作 */}
      {showActions && (
        <button
          onClick={() => isInBasket ? removeFromBasket(item.id) : addToBasket(item)}
          className={`w-full py-4 rounded-2xl text-lg font-bold flex items-center justify-center gap-3 transition-all active:scale-[0.98] ${
            isInBasket
              ? 'bg-dy-cyan/10 text-dy-cyan border border-dy-cyan/20'
              : 'btn-primary'
          }`}
        >
          <ShoppingBag size={20} />
          {isInBasket ? '已收入篮' : '收入灵感篮'}
        </button>
      )}
    </div>
  );
}
