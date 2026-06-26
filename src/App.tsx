import { useEffect } from 'react';
import { useAppStore } from './stores/useAppStore';
import TabBar from './components/TabBar';
import TopBar from './components/TopBar';
import FloatingBasket from './components/FloatingBasket';
import InspirationPage from './pages/InspirationPage';
import CreatePage from './pages/CreatePage';
import MePage from './pages/MePage';
import { Loader2 } from 'lucide-react';

function GlobalToast() {
  const toast = useAppStore((s) => s.toast);
  const clearToast = useAppStore((s) => s.clearToast);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => clearToast(), 3200);
    return () => clearTimeout(timer);
  }, [toast, clearToast]);

  if (!toast) return null;

  const borderColor =
    toast.type === 'success'
      ? 'border-dy-cyan/30'
      : toast.type === 'error'
        ? 'border-dy-accent/30'
        : 'border-white/10';

  return (
    <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[200] animate-fade-in-up pointer-events-none">
      <div className={`glass-card rounded-2xl px-8 py-4 flex items-center gap-3 border ${borderColor}`}>
        <div
          className={`w-2 h-2 rounded-full ${
            toast.type === 'success'
              ? 'bg-dy-cyan'
              : toast.type === 'error'
                ? 'bg-dy-accent'
                : 'bg-dy-gold'
          }`}
        />
        <span className="text-base font-semibold text-white">{toast.message}</span>
      </div>
    </div>
  );
}

function App() {
  const activeTab = useAppStore((s) => s.activeTab);
  const isHydrated = useAppStore((s) => s.isHydrated);
  const apiOnline = useAppStore((s) => s.apiOnline);
  const bootstrap = useAppStore((s) => s.bootstrap);

  useEffect(() => {
    bootstrap();
  }, [bootstrap]);

  if (!isHydrated) {
    return (
      <div className="min-h-screen w-full bg-[#050507] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 size={40} className="text-dy-accent animate-spin" />
          <p className="text-dy-text-muted text-base">星卡创作 SPARK 加载中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-[#050507] relative overflow-hidden">
      <div className="absolute top-0 left-[10%] w-[50%] h-[50%] rounded-full bg-[#FF0050]/4 blur-[150px] pointer-events-none" />
      <div className="absolute bottom-0 right-[10%] w-[40%] h-[40%] rounded-full bg-[#00D2FF]/4 blur-[120px] pointer-events-none" />
      <div className="absolute top-[30%] left-[50%] -translate-x-1/2 w-[50%] h-[50%] rounded-full bg-[#FF6B00]/3 blur-[180px] pointer-events-none" />

      <div className="relative z-10 flex min-h-screen">
        <div className="hidden md:flex md:flex-col md:w-64 md:shrink-0 md:border-r md:border-white/5 md:bg-[#0a0a0f]/50 md:backdrop-blur-2xl sticky top-0 h-screen py-8">
          <div className="px-6 mb-12">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-dy-accent to-dy-orange flex items-center justify-center shadow-lg shadow-dy-accent/20">
                <span className="text-white font-black text-xl">S</span>
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight">星卡创作</h1>
                <p className="text-xs text-dy-text-muted tracking-widest uppercase">SPARK</p>
              </div>
            </div>
          </div>
          <div className="px-4">
            <TabBar layout="vertical" />
          </div>
          <div className="mt-auto px-4 pb-8">
            <div className="glass-card rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-3">
                <div
                  className={`w-2.5 h-2.5 rounded-full ${apiOnline ? 'bg-dy-cyan animate-pulse' : 'bg-dy-accent'}`}
                />
                <span className="text-sm text-dy-text-muted">
                  {apiOnline ? '后端已连接' : '预览 Demo'}
                </span>
              </div>
              <p className="text-sm text-dy-text-secondary">
                {apiOnline ? '数据实时同步 SQLite' : '可直接体验，无需安装'}
              </p>
            </div>
          </div>
        </div>

        <div className="flex-1 flex flex-col min-h-screen">
          <TopBar />

          <main className="flex-1 overflow-y-auto scroll-container">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 lg:py-12 pb-28 md:pb-8">
              {activeTab === 'inspiration' && <InspirationPage />}
              {activeTab === 'create' && <CreatePage />}
              {activeTab === 'me' && <MePage />}
            </div>
          </main>

          <FloatingBasket />
        </div>
      </div>

      <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 pb-[env(safe-area-inset-bottom)]">
        <TabBar layout="horizontal" />
      </div>

      <GlobalToast />
    </div>
  );
}

export default App;
