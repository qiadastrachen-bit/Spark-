import { Sparkles, Zap, User, Star, ShoppingBag, Coins } from 'lucide-react';
import { useAppStore } from '../stores/useAppStore';
import { TabType } from '../types';

const TABS: { id: TabType; label: string; icon: typeof Sparkles }[] = [
  { id: 'inspiration', label: '灵感', icon: Sparkles },
  { id: 'create', label: '创作', icon: Zap },
  { id: 'me', label: '我的', icon: User },
];

interface TabBarProps {
  layout?: 'horizontal' | 'vertical';
}

export default function TabBar({ layout = 'horizontal' }: TabBarProps) {
  const activeTab = useAppStore((s) => s.activeTab);
  const setActiveTab = useAppStore((s) => s.setActiveTab);

  if (layout === 'vertical') {
    return (
      <nav className="space-y-2">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all duration-200 group ${
                isActive
                  ? 'bg-white/10 text-white border border-white/10'
                  : 'text-dy-text-muted hover:text-dy-text-primary hover:bg-white/5'
              }`}
            >
              <div className={`relative ${isActive ? 'text-white' : ''}`}>
                <Icon size={24} strokeWidth={isActive ? 2.5 : 1.5} />
              </div>
              <span className="text-base font-semibold">{tab.label}</span>
              {isActive && (
                <div className="ml-auto w-2 h-2 rounded-full bg-dy-accent" />
              )}
            </button>
          );
        })}
      </nav>
    );
  }

  return (
    <nav className="h-16 bg-dy-surface/95 backdrop-blur-xl border-t border-white/5 flex items-center justify-around px-4">
      {TABS.map((tab) => {
        const isActive = activeTab === tab.id;
        const Icon = tab.icon;
        return (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex flex-col items-center gap-2 py-3 px-8 rounded-2xl transition-all duration-300 ${
              isActive ? 'text-white' : 'text-dy-text-muted hover:text-dy-text-secondary'
            }`}
          >
            <div className={`relative transition-all duration-300 ${isActive ? 'scale-110' : 'scale-100'}`}>
              <Icon size={28} strokeWidth={isActive ? 2.5 : 1.5} />
              {isActive && (
                <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-dy-accent" />
              )}
            </div>
            <span className={`text-base font-medium transition-all ${isActive ? 'opacity-100' : 'opacity-60'}`}>
              {tab.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
