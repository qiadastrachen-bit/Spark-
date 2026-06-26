import { Coins, FileText, Settings, ChevronRight, Plus, History, ArrowRight, Star, Zap, Lock, Sparkles, TrendingUp, Users, Hash, ArrowUpRight } from 'lucide-react';
import { useAppStore } from '../stores/useAppStore';
import { useState } from 'react';

export default function MePage() {
  const points = useAppStore((s) => s.points);
  const transactions = useAppStore((s) => s.transactions);
  const drafts = useAppStore((s) => s.drafts);
  const useRealAI = useAppStore((s) => s.useRealAI);
  const setUseRealAI = useAppStore((s) => s.setUseRealAI);
  const hasApiKey = useAppStore((s) => s.hasApiKey);
  const apiBaseUrl = useAppStore((s) => s.apiBaseUrl);
  const saveApiSettings = useAppStore((s) => s.saveApiSettings);
  const recharge = useAppStore((s) => s.recharge);
  const loadDraft = useAppStore((s) => s.loadDraft);
  const setActiveTab = useAppStore((s) => s.setActiveTab);

  const [showHistory, setShowHistory] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [baseUrlInput, setBaseUrlInput] = useState('');

  const formatTime = (ts: number) => {
    const d = new Date(ts);
    return `${d.getMonth() + 1}/${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`;
  };

  const totalEarned = transactions.filter(t => t.amount > 0).reduce((a, b) => a + b.amount, 0);
  const totalSpent = Math.abs(transactions.filter(t => t.amount < 0).reduce((a, b) => a + b.amount, 0));

  return (
    <div className="space-y-10">
      {/* 页面标题 */}
      <div className="space-y-2">
        <h1 className="hero-title">个人中心</h1>
        <p className="body-text">管理积分、查看作品和配置</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* 左侧：积分 + 草稿 */}
        <div className="md:col-span-2 space-y-8">
          {/* 积分卡片 - 大色块 */}
          <div className="glass-card rounded-3xl p-8 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-48 h-48 bg-dy-accent/5 rounded-full blur-3xl" />
            <div className="absolute bottom-0 left-0 w-40 h-40 bg-dy-cyan/5 rounded-full blur-3xl" />

            <div className="relative z-10">
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-dy-gold/20 to-dy-orange/20 flex items-center justify-center border border-dy-gold/20">
                    <Coins size={28} className="text-dy-gold" />
                  </div>
                  <div>
                    <p className="text-base text-dy-text-muted">星尘余额</p>
                    <p className="text-4xl font-bold text-white tracking-tight tabular-nums">{points}</p>
                  </div>
                </div>
                <div className="text-right space-y-1">
                  <div className="text-sm text-dy-text-muted">
                    <span className="text-dy-gold font-bold text-lg">+{totalEarned}</span> 累计获得
                  </div>
                  <div className="text-sm text-dy-text-muted">
                    <span className="text-dy-accent font-bold text-lg">-{totalSpent}</span> 累计消耗
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setShowHistory(!showHistory)}
                  className="btn-secondary flex-1 py-3.5 text-base flex items-center justify-center gap-2"
                >
                  <History size={18} />
                  {showHistory ? '收起流水' : '查看流水'}
                </button>
                <button
                  onClick={() => recharge()}
                  className="btn-primary flex-1 py-3.5 text-base flex items-center justify-center gap-2"
                >
                  <Plus size={18} />
                  充值 +50
                </button>
              </div>
            </div>
          </div>

          {/* 流水记录 */}
          {showHistory && (
            <div className="glass-card rounded-3xl overflow-hidden animate-fade-in-up">
              <div className="px-8 py-6 border-b border-white/5">
                <h3 className="section-title">积分流水</h3>
              </div>
              <div className="divide-y divide-white/5">
                {transactions.map((tx) => (
                  <div key={tx.id} className="flex items-center justify-between px-8 py-4 hover:bg-white/5 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                        tx.amount > 0 ? 'bg-dy-gold/10' : 'bg-dy-accent/10'
                      }`}>
                        {tx.amount > 0 ? (
                          <Plus size={16} className="text-dy-gold" />
                        ) : (
                          <Zap size={16} className="text-dy-accent" />
                        )}
                      </div>
                      <div>
                        <p className="text-base text-white font-medium">{tx.reason}</p>
                        <p className="text-sm text-dy-text-muted">{formatTime(tx.timestamp)}</p>
                      </div>
                    </div>
                    <span className={`text-lg font-bold ${tx.amount > 0 ? 'text-dy-gold' : 'text-white'}`}>
                      {tx.amount > 0 ? '+' : ''}{tx.amount}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 作品草稿 */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="section-title flex items-center gap-2">
                <FileText size={22} className="text-dy-cyan" />
                作品草稿
              </h3>
              <span className="text-base text-dy-text-muted">{drafts.length} 个</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {drafts.map((draft) => (
                <div
                  key={draft.id}
                  onClick={() => {
                    loadDraft(draft);
                    setActiveTab('create');
                  }}
                  className="glass-card rounded-3xl p-6 hover:border-white/10 transition-all group cursor-pointer"
                >
                  <div className="flex items-start justify-between mb-4">
                    <h4 className="text-lg font-bold text-white group-hover:text-dy-accent transition-colors">
                      {draft.title}
                    </h4>
                    <ArrowUpRight size={18} className="text-dy-text-muted opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                  <p className="text-base text-dy-text-secondary leading-relaxed mb-5 line-clamp-2">
                    {draft.preview}
                  </p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <span className="text-sm text-dy-text-muted">{formatTime(draft.updatedAt)}</span>
                      <span className="text-sm text-dy-cyan">{draft.nodeCount} 个节点</span>
                    </div>
                    <div className="flex items-center gap-1 text-sm text-dy-text-muted">
                      <Zap size={12} />
                      <span>可编辑</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 右侧：消耗速查 + 设置 + 数据 */}
        <div className="space-y-6">
          {/* 消耗速查 */}
          <div className="glass-card rounded-3xl p-6">
            <h3 className="section-title mb-6 flex items-center gap-2">
              <Zap size={20} className="text-dy-accent" />
              星尘消耗速查
            </h3>
            <div className="space-y-4">
              {[
                { icon: Sparkles, label: '灵感抽卡', cost: 5, color: 'text-dy-accent', bg: 'bg-dy-accent/10' },
                { icon: TrendingUp, label: '火花引导', cost: 8, color: 'text-dy-cyan', bg: 'bg-dy-cyan/10' },
                { icon: FileText, label: '链式整理', cost: 10, color: 'text-dy-orange', bg: 'bg-dy-orange/10' },
                { icon: Lock, label: '完整导出', cost: 20, color: 'text-dy-gold', bg: 'bg-dy-gold/10' },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.label} className="flex items-center gap-4 p-4 rounded-2xl bg-white/5 border border-white/5">
                    <div className={`w-10 h-10 rounded-xl ${item.bg} flex items-center justify-center`}>
                      <Icon size={18} className={item.color} />
                    </div>
                    <div className="flex-1">
                      <p className="text-base font-semibold text-white">{item.label}</p>
                      <p className="text-sm text-dy-text-muted">-{item.cost} 星尘</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 设置 */}
          <div className="glass-card rounded-3xl p-6">
            <h3 className="section-title mb-2 flex items-center gap-2">
              <Settings size={20} className="text-dy-text-muted" />
              API 接入
            </h3>
            <p className="text-sm text-dy-text-muted mb-6">
              方式一：在此填写 Key 并保存 · 方式二：在{' '}
              <code className="text-dy-cyan text-xs">backend/.env</code> 配置{' '}
              <code className="text-dy-cyan text-xs">OPENAI_API_KEY</code>
            </p>
            <div className="space-y-4">
              <div className="p-5 rounded-2xl bg-white/5 border border-white/5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-base font-semibold text-white">AI 模式</p>
                    <p className="text-sm text-dy-text-muted mt-1">
                      {hasApiKey ? '已配置 API Key' : 'Demo 模拟（可填 Key 切真实）'}
                    </p>
                  </div>
                  <button
                    onClick={() => setUseRealAI(!useRealAI)}
                    role="switch"
                    aria-checked={useRealAI}
                    aria-label="切换 AI 模式"
                    className={`w-14 h-8 rounded-full transition-all relative ${
                      useRealAI ? 'bg-dy-accent' : 'bg-white/10'
                    }`}
                  >
                    <div
                      className={`absolute top-0.5 w-7 h-7 rounded-full bg-white shadow-md transition-all ${
                        useRealAI ? 'left-[26px]' : 'left-0.5'
                      }`}
                    />
                  </button>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-white/5 border border-white/5 space-y-4">
                <p className="text-sm font-semibold text-white">API 配置（仅存服务端）</p>
                <input
                  type="password"
                  value={apiKeyInput}
                  onChange={(e) => setApiKeyInput(e.target.value)}
                  placeholder={hasApiKey ? '已保存 Key，输入新 Key 覆盖' : 'OpenAI API Key'}
                  className="dy-input text-sm"
                />
                <input
                  type="text"
                  value={baseUrlInput || apiBaseUrl}
                  onChange={(e) => setBaseUrlInput(e.target.value)}
                  placeholder="API Base URL（默认 OpenAI）"
                  className="dy-input text-sm"
                />
                <button
                  onClick={() => saveApiSettings(apiKeyInput, baseUrlInput || apiBaseUrl)}
                  className="btn-secondary w-full py-3 text-sm font-semibold"
                >
                  保存 API 配置
                </button>
              </div>
            </div>
          </div>

          {/* 数据统计 */}
          <div className="glass-card rounded-3xl p-6">
            <h3 className="section-title mb-6 flex items-center gap-2">
              <TrendingUp size={20} className="text-dy-cyan" />
              创作数据
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-5 rounded-2xl bg-white/5 border border-white/5 text-center">
                <p className="text-3xl font-bold text-white">{drafts.length}</p>
                <p className="text-sm text-dy-text-muted mt-1">作品草稿</p>
              </div>
              <div className="p-5 rounded-2xl bg-white/5 border border-white/5 text-center">
                <p className="text-3xl font-bold text-white">{transactions.length}</p>
                <p className="text-sm text-dy-text-muted mt-1">积分操作</p>
              </div>
              <div className="p-5 rounded-2xl bg-white/5 border border-white/5 text-center">
                <p className="text-3xl font-bold text-dy-accent">{totalSpent}</p>
                <p className="text-sm text-dy-text-muted mt-1">累计创作</p>
              </div>
              <div className="p-5 rounded-2xl bg-white/5 border border-white/5 text-center">
                <p className="text-3xl font-bold text-dy-gold">{points}</p>
                <p className="text-sm text-dy-text-muted mt-1">当前余额</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
