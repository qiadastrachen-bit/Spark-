import { useState } from 'react';
import { Sparkles, RotateCcw, Layers, ShoppingBag, ArrowRight, Star, Filter, Flame, Search, Sparkle } from 'lucide-react';
import { useAppStore } from '../stores/useAppStore';
import InspirationCard from '../components/InspirationCard';
import { InspirationCategory, InspirationItem } from '../types';
import { CATEGORY_LABELS, CATEGORY_COLORS } from '../stores/mockData';

type ViewMode = 'draw' | 'browse';

const CATEGORIES: { id: InspirationCategory | 'all'; label: string; color: string; icon: typeof Star }[] = [
  { id: 'all', label: '全部', color: '#FFFFFF', icon: Star },
  { id: 'hook', label: '钩子', color: CATEGORY_COLORS.hook, icon: Flame },
  { id: 'structure', label: '结构', color: CATEGORY_COLORS.structure, icon: Layers },
  { id: 'shot', label: '分镜', color: CATEGORY_COLORS.shot, icon: Star },
  { id: 'music', label: '配乐', color: CATEGORY_COLORS.music, icon: Sparkles },
  { id: 'comment', label: '评论', color: CATEGORY_COLORS.comment, icon: Star },
  { id: 'topic', label: '热点', color: CATEGORY_COLORS.topic, icon: Flame },
];

export default function InspirationPage() {
  const [viewMode, setViewMode] = useState<ViewMode>('draw');
  const [selectedCategory, setSelectedCategory] = useState<InspirationCategory | 'all'>('all');
  const drawState = useAppStore((s) => s.drawState);
  const drawnCard = useAppStore((s) => s.drawnCard);
  const drawCard = useAppStore((s) => s.drawCard);
  const addToBasket = useAppStore((s) => s.addToBasket);
  const isInBasket = useAppStore((s) => s.isInBasket);
  const basket = useAppStore((s) => s.basket);
  const inspirations = useAppStore((s) => s.inspirations);
  const setActiveTab = useAppStore((s) => s.setActiveTab);
  const points = useAppStore((s) => s.points);

  const handleDraw = () => {
    if (points < 5) return;
    drawCard();
  };

  const handleAddToBasket = (card: InspirationItem) => {
    addToBasket(card);
  };

  const filteredInspirations = selectedCategory === 'all'
    ? inspirations
    : inspirations.filter((i) => i.category === selectedCategory);

  return (
    <div className="space-y-10">
      {/* 页面标题 */}
      <div className="space-y-2">
        <h1 className="hero-title">灵感池</h1>
        <p className="body-text">抽取元素，构建你的创作素材库</p>
      </div>

      {/* 视图切换 */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => setViewMode('draw')}
          className={`px-6 py-3 rounded-2xl text-base font-semibold transition-all ${
            viewMode === 'draw'
              ? 'bg-white/10 text-white border border-white/10'
              : 'text-dy-text-muted hover:text-white hover:bg-white/5'
          }`}
        >
          <span className="flex items-center gap-2">
            <Sparkles size={18} />
            抽卡
          </span>
        </button>
        <button
          onClick={() => setViewMode('browse')}
          className={`px-6 py-3 rounded-2xl text-base font-semibold transition-all ${
            viewMode === 'browse'
              ? 'bg-white/10 text-white border border-white/10'
              : 'text-dy-text-muted hover:text-white hover:bg-white/5'
          }`}
        >
          <span className="flex items-center gap-2">
            <Search size={18} />
            分类浏览
          </span>
        </button>
      </div>

      {/* 抽卡视图 */}
      {viewMode === 'draw' && (
        <div className="space-y-8">
          {/* 抽卡主区域 */}
          <div className="glass-card rounded-3xl p-10 lg:p-16 text-center relative overflow-hidden">
            <div className="absolute top-0 right-0 w-80 h-80 bg-dy-accent/5 rounded-full blur-[100px]" />
            <div className="absolute bottom-0 left-0 w-60 h-60 bg-dy-cyan/5 rounded-full blur-[80px]" />

            <div className="relative z-10">
              <div className="inline-flex items-center gap-2 mb-4">
                <Sparkles size={22} className="text-dy-accent" />
                <span className="text-lg font-semibold text-dy-accent">灵感抽卡</span>
              </div>
              <p className="text-base text-dy-text-muted mb-2">每次消耗 5 星尘</p>
              <p className="text-sm text-dy-text-muted mb-10">已抽取灵感将自动进入灵感篮</p>

              {/* 卡片区域 */}
              <div className="relative h-[320px] flex items-center justify-center mb-8">
                {drawState === 'idle' && (
                  <div className="text-center">
                    <div
                      className="w-64 h-80 mx-auto rounded-3xl bg-gradient-to-b from-white/10 to-white/5 border border-white/10 flex items-center justify-center mb-6 cursor-pointer hover:border-dy-accent/30 transition-all group"
                      onClick={handleDraw}
                    >
                      <div className="text-center">
                        <div className="w-20 h-20 rounded-2xl bg-white/10 flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                          <Sparkles size={40} className="text-dy-accent" />
                        </div>
                        <p className="text-xl font-bold text-white">点击抽卡</p>
                        <p className="text-base text-dy-text-muted mt-2">-5 星尘</p>
                      </div>
                    </div>
                  </div>
                )}

                {drawState === 'shuffling' && (
                  <div className="text-center">
                    <div className="w-64 h-80 mx-auto rounded-3xl bg-gradient-to-br from-dy-accent/15 to-dy-orange/10 border border-dy-accent/20 flex items-center justify-center mb-4 animate-glow-pulse">
                      <div className="text-center">
                        <Sparkles size={48} className="text-dy-accent mx-auto mb-4 animate-pulse" />
                        <p className="text-lg font-bold text-white animate-pulse">灵感抽取中...</p>
                      </div>
                    </div>
                    <div className="flex gap-2 justify-center">
                      {[0, 1, 2].map((i) => (
                        <div
                          key={i}
                          className="w-2.5 h-2.5 rounded-full bg-dy-accent animate-pulse"
                          style={{ animationDelay: `${i * 0.2}s` }}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {drawState === 'revealed' && drawnCard && (
                  <div className="animate-card-reveal w-full max-w-lg mx-auto">
                    <div className="glass-card rounded-3xl overflow-hidden relative">
                      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-dy-accent via-dy-orange to-dy-cyan" />

                      <div className="p-8">
                        <div className="flex items-center gap-3 mb-4">
                          <div
                            className="px-4 py-1.5 rounded-full text-xs font-bold uppercase"
                            style={{
                              backgroundColor: `${CATEGORY_COLORS[drawnCard.category]}15`,
                              color: CATEGORY_COLORS[drawnCard.category],
                              border: `1px solid ${CATEGORY_COLORS[drawnCard.category]}30`,
                            }}
                          >
                            {CATEGORY_LABELS[drawnCard.category]}
                          </div>
                          <div className="flex items-center gap-1 text-sm text-dy-text-muted">
                            <Star size={14} />
                            <span>{drawnCard.used} 次使用</span>
                          </div>
                        </div>

                        <h3 className="text-2xl font-bold text-white mb-3">{drawnCard.title}</h3>
                        <p className="text-base text-dy-text-secondary leading-relaxed mb-6">{drawnCard.content}</p>

                        <div className="flex flex-wrap gap-2 mb-8">
                          {drawnCard.tags.map((tag) => (
                            <span key={tag} className="tag-chip">{tag}</span>
                          ))}
                        </div>

                        <div className="flex gap-3">
                          <button
                            onClick={handleDraw}
                            className="btn-secondary flex-1 py-3.5 text-base flex items-center justify-center gap-2"
                          >
                            <RotateCcw size={18} />
                            再抽一次
                          </button>
                          <button
                            onClick={() => handleAddToBasket(drawnCard)}
                            disabled={isInBasket(drawnCard.id)}
                            className={`flex-1 py-3.5 rounded-2xl font-semibold text-base flex items-center justify-center gap-2 transition-all active:scale-95 ${
                              isInBasket(drawnCard.id)
                                ? 'bg-dy-cyan/10 text-dy-cyan border border-dy-cyan/30'
                                : 'btn-primary'
                            }`}
                          >
                            <ShoppingBag size={18} />
                            {isInBasket(drawnCard.id) ? '已收入' : '收入篮'}
                          </button>
                        </div>

                        {basket.length > 0 && (
                          <button
                            onClick={() => setActiveTab('create')}
                            className="w-full mt-4 py-3 rounded-2xl text-base font-semibold text-dy-text-muted hover:text-white border border-transparent hover:border-white/10 transition-all flex items-center justify-center gap-2"
                          >
                            去创作
                            <ArrowRight size={18} />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 最近收入 */}
          {basket.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="section-title">最近收入</h3>
                <button
                  onClick={() => setActiveTab('create')}
                  className="text-sm text-dy-cyan flex items-center gap-1 hover:underline"
                >
                  去创作 <ArrowRight size={14} />
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {basket.slice(-3).reverse().map((item) => (
                  <InspirationCard key={item.id} item={item} compact showActions={false} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 浏览视图 */}
      {viewMode === 'browse' && (
        <div className="space-y-8">
          {/* 类别筛选 - 带滚动指示器 */}
          <div className="relative">
            <div className="flex gap-3 overflow-x-auto pb-2 scroll-container px-1">
              {CATEGORIES.map((cat) => {
                const Icon = cat.icon;
                const isActive = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`shrink-0 flex items-center gap-2 px-4 py-2 rounded-xl text-base font-semibold transition-all border min-h-[44px] ${
                      isActive
                        ? 'text-white border-white/20 bg-white/10'
                        : 'text-dy-text-muted border-white/5 bg-white/5 hover:border-white/10 hover:bg-white/8'
                    }`}
                  >
                    <Icon size={16} style={{ color: isActive ? cat.color : undefined }} />
                    <span style={{ color: isActive ? cat.color : undefined }}>{cat.label}</span>
                  </button>
                );
              })}
            </div>
            {/* 左渐变遮罩 */}
            <div className="absolute left-0 top-0 bottom-2 w-8 bg-gradient-to-r from-[#050507] to-transparent pointer-events-none" />
            {/* 右渐变遮罩 */}
            <div className="absolute right-0 top-0 bottom-2 w-8 bg-gradient-to-l from-[#050507] to-transparent pointer-events-none" />
          </div>

          {/* 统计 */}
          <div className="flex items-center gap-2 text-sm text-dy-text-muted">
            <Filter size={16} />
            <span>共 {filteredInspirations.length} 条灵感</span>
          </div>

          {/* 网格 */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredInspirations.map((item, idx) => (
              <InspirationCard key={item.id} item={item} index={idx} />
            ))}
          </div>

          {filteredInspirations.length === 0 && (
            <div className="text-center py-20 text-dy-text-muted">
              <Filter size={64} className="mx-auto mb-4 opacity-30" />
              <p className="text-lg">该分类下暂无灵感</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
