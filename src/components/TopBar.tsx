import { ShoppingBag, Coins } from 'lucide-react';
import { useAppStore } from '../stores/useAppStore';

export default function TopBar() {
  const points = useAppStore((s) => s.points);
  const basket = useAppStore((s) => s.basket);
  const setBasketOpen = useAppStore((s) => s.setBasketOpen);

  return (
    <header className="sticky top-0 z-40 bg-dy-surface/70 backdrop-blur-2xl border-b border-white/5">
      <div className="mx-auto px-6 lg:px-12 h-20 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-dy-accent to-dy-orange flex items-center justify-center shadow-lg shadow-dy-accent/20">
            <span className="text-white font-black text-xl">S</span>
          </div>
          <span className="text-xl font-bold tracking-tight">星卡创作</span>
        </div>

        {/* Right actions */}
        <div className="flex items-center gap-5">
          <div className="flex items-center gap-3 bg-white/5 rounded-2xl px-5 py-3 border border-white/5">
            <Coins size={22} className="text-dy-gold" />
            <span className="text-lg font-bold text-dy-gold">{points}</span>
          </div>

          <button
            onClick={() => setBasketOpen(true)}
            className="relative flex items-center gap-3 bg-white/5 rounded-2xl px-5 py-3 border border-white/5 hover:bg-white/8 transition-colors active:scale-95"
          >
            <ShoppingBag size={22} className="text-dy-cyan" />
            <span className="text-lg font-bold text-dy-cyan">{basket.length}</span>
            {basket.length > 0 && (
              <span className="absolute -top-2 -right-2 w-6 h-6 bg-dy-accent rounded-full text-xs font-bold flex items-center justify-center text-white ring-2 ring-dy-surface">
                {basket.length}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
