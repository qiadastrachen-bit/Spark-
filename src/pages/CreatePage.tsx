import { useState, useEffect, useRef } from 'react';
import {
  Send,
  Sparkles,
  FileText,
  ChevronLeft,
  ChevronRight,
  Zap,
  Lock,
  AlertTriangle,
  Music,
  Camera,
  Smile,
  MessageCircle,
  Volume2,
  Type,
  Hash,
  Loader2,
} from 'lucide-react';
import { useAppStore } from '../stores/useAppStore';
import { ChainNode, ChatMessage } from '../types';
import CommentParsePanel from '../components/CommentParsePanel';
import MindMapCanvas from '../components/MindMapCanvas';
import ChainFlowMap from '../components/ChainFlowMap';

export default function CreatePage() {
  const sparkInput = useAppStore((s) => s.sparkInput);
  const setSparkInput = useAppStore((s) => s.setSparkInput);
  const addChatMessage = useAppStore((s) => s.addChatMessage);
  const chatMessages = useAppStore((s) => s.chatMessages);
  const clearChat = useAppStore((s) => s.clearChat);
  const currentProject = useAppStore((s) => s.currentProject);
  const setCurrentProject = useAppStore((s) => s.setCurrentProject);
  const createProject = useAppStore((s) => s.createProject);
  const addNode = useAppStore((s) => s.addNode);
  const updateNode = useAppStore((s) => s.updateNode);
  const points = useAppStore((s) => s.points);
  const basket = useAppStore((s) => s.basket);
  const sparkGuide = useAppStore((s) => s.sparkGuide);
  const plotToChain = useAppStore((s) => s.plotToChain);
  const exportProject = useAppStore((s) => s.exportProject);
  const isLoading = useAppStore((s) => s.isLoading);

  const [mode, setMode] = useState<'input' | 'chat' | 'editor'>('input');
  const [currentNodeIndex, setCurrentNodeIndex] = useState(0);
  const [expandedField, setExpandedField] = useState<string | null>(null);
  const [chatInput, setChatInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const handleSparkSubmit = async () => {
    const text = sparkInput.trim();
    if (!text) return;
    const isShort = text.length < 50;
    const minCost = isShort ? 8 : 10;
    if (points < minCost) return;

    setIsSubmitting(true);
    try {
      if (isShort) {
        await createProject(text.slice(0, 20), 'spark');
        setMode('chat');
        await sparkGuide();
      } else {
        const nodes = await plotToChain(text);
        if (nodes?.length) {
          await createProject(text.slice(0, 20), 'plot', nodes);
          setMode('editor');
          setCurrentNodeIndex(0);
        }
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChatSubmit = async () => {
    if (!chatInput.trim() || isSubmitting) return;
    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content: chatInput.trim(),
    };
    addChatMessage(userMsg);
    setChatInput('');
    setIsSubmitting(true);
    try {
      await sparkGuide();
      const project = useAppStore.getState().currentProject;
      if (project?.nodes.length) {
        setMode('editor');
        setCurrentNodeIndex(0);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRestart = () => {
    setMode('input');
    setCurrentNodeIndex(0);
    setSparkInput('');
    clearChat();
    setCurrentProject(null);
  };

  const handleExport = async () => {
    setIsSubmitting(true);
    try {
      await exportProject();
    } finally {
      setIsSubmitting(false);
    }
  };

  const nodes = currentProject?.nodes || [];
  const currentNode = nodes[currentNodeIndex];
  const canEnterEditor = nodes.length > 0;
  const lastMsg = chatMessages[chatMessages.length - 1];
  const needsNodeGeneration =
    mode === 'chat' &&
    !canEnterEditor &&
    lastMsg?.role === 'assistant' &&
    (lastMsg?.type === 'suggestion' ||
      lastMsg.content.includes('信息够了') ||
      lastMsg.content.includes('链式脚本'));

  const handleGenerateNodes = async () => {
    setIsSubmitting(true);
    try {
      const generated = await plotToChain(sparkInput || '火花创作');
      if (generated?.length) {
        const project = useAppStore.getState().currentProject;
        if (project) {
          useAppStore.setState({
            currentProject: { ...project, nodes: generated, updatedAt: Date.now() },
          });
          await useAppStore.getState().persistProject();
        }
        setMode('editor');
        setCurrentNodeIndex(0);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const goNext = () => {
    if (currentNodeIndex < nodes.length - 1) setCurrentNodeIndex((i) => i + 1);
  };
  const goPrev = () => {
    if (currentNodeIndex > 0) setCurrentNodeIndex((i) => i - 1);
  };
  const toggleField = (field: string) =>
    setExpandedField(expandedField === field ? null : field);
  const updateField = (field: keyof ChainNode, value: string) => {
    if (currentNode) updateNode(currentNode.id, { [field]: value });
  };
  const addFieldItem = (field: keyof ChainNode, item: string) => {
    if (!currentNode) return;
    const arr = (currentNode[field] as string[]) || [];
    updateNode(currentNode.id, { [field]: [...arr, item] });
  };
  const removeFieldItem = (field: keyof ChainNode, index: number) => {
    if (!currentNode) return;
    const arr = (currentNode[field] as string[]) || [];
    updateNode(currentNode.id, { [field]: arr.filter((_, i) => i !== index) });
  };
  const updateFieldItem = (field: keyof ChainNode, index: number, value: string) => {
    if (!currentNode) return;
    const arr = (currentNode[field] as string[]) || [];
    updateNode(currentNode.id, {
      [field]: arr.map((v, i) => (i === index ? value : v)),
    });
  };

  useEffect(() => {
    if (scrollRef.current && mode === 'chat') {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chatMessages, mode, isSubmitting]);

  useEffect(() => {
    if (currentProject && currentProject.nodes.length > 0 && mode === 'input') {
      setMode('editor');
      setCurrentNodeIndex(0);
    }
  }, [currentProject, mode]);

  // 对话完成后自动进入链式节点编辑
  useEffect(() => {
    if (mode === 'chat' && currentProject && currentProject.nodes.length > 0) {
      setMode('editor');
      setCurrentNodeIndex(0);
      useAppStore.getState().showToast('链式脚本已生成，可逐段编辑', 'success');
    }
  }, [currentProject?.nodes?.length, mode]);

  const isShortSpark = sparkInput.trim().length < 50;
  const sparkCost = isShortSpark ? 8 : 10;
  const showTyping = isSubmitting || isLoading;

  return (
    <div className="space-y-10">
      <div className="space-y-2">
        <h1 className="hero-title">创作台</h1>
        <p className="body-text">从火花到链式脚本，一站式编排</p>
      </div>

      {mode === 'input' && <CommentParsePanel />}

      {mode !== 'input' && (
        <button
          onClick={handleRestart}
          className="btn-secondary px-5 py-3 text-base flex items-center gap-2"
        >
          <ChevronLeft size={18} />
          重新开始
        </button>
      )}

      {mode === 'input' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="glass-card rounded-3xl p-10 lg:p-14 text-center relative overflow-hidden">
            <div className="absolute top-0 right-0 w-40 h-40 bg-dy-accent/5 rounded-full blur-3xl" />
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-dy-cyan/5 rounded-full blur-3xl" />

            <div className="relative z-10">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-dy-accent/20 to-dy-orange/20 flex items-center justify-center mx-auto mb-6 border border-dy-accent/20 shadow-lg shadow-dy-accent/10">
                <Zap size={40} className="text-dy-accent" />
              </div>
              <h2 className="page-title mb-3">你的火花是什么？</h2>
              <p className="text-base text-dy-text-muted mb-8">
                输入一句话或一段剧情，AI 自动判断并引导创作
              </p>

              <div className="bg-white/5 rounded-2xl border border-white/10 p-1 mb-6">
                <textarea
                  value={sparkInput}
                  onChange={(e) => setSparkInput(e.target.value)}
                  placeholder="比如：相亲遇到老板的儿子..."
                  className="w-full bg-transparent text-white p-5 rounded-xl text-lg leading-relaxed resize-none outline-none placeholder:text-dy-text-muted min-h-[140px] md:min-h-[160px]"
                />
              </div>

              {basket.length > 0 && (
                <div className="flex items-center gap-2 mb-6 justify-center">
                  <Sparkles size={18} className="text-dy-cyan" />
                  <span className="text-base text-dy-cyan">已带入 {basket.length} 个灵感到创作</span>
                </div>
              )}

              <button
                onClick={handleSparkSubmit}
                disabled={!sparkInput.trim() || points < sparkCost || isSubmitting}
                className={`btn-primary px-10 py-4 text-lg flex items-center justify-center gap-3 mx-auto ${
                  !sparkInput.trim() || points < sparkCost || isSubmitting
                    ? 'opacity-50 cursor-not-allowed'
                    : ''
                }`}
              >
                {isSubmitting ? <Loader2 size={20} className="animate-spin" /> : <Send size={20} />}
                {isShortSpark ? '开启火花引导' : '整理链式脚本'}
                <span className="text-base opacity-80 ml-1">-{sparkCost} 星尘</span>
              </button>

              {points < sparkCost && (
                <p className="text-center text-base text-dy-accent mt-4 flex items-center justify-center gap-2">
                  <AlertTriangle size={16} />
                  星尘不足，先去灵感池或充值
                </p>
              )}
            </div>
          </div>

          {basket.length > 0 && (
            <div>
              <h3 className="section-title mb-4 flex items-center gap-2">
                <Sparkles size={20} className="text-dy-cyan" />
                已选灵感
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {basket.map((item) => (
                  <div key={item.id} className="glass-card rounded-2xl p-4 flex items-start gap-4">
                    <div
                      className="w-3 h-3 rounded-full mt-1.5 shrink-0"
                      style={{ backgroundColor: item.category }}
                    />
                    <div className="min-w-0">
                      <h4 className="text-base font-semibold text-white truncate">{item.title}</h4>
                      <p className="text-sm text-dy-text-muted mt-1 line-clamp-2">{item.content}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {mode === 'chat' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <MindMapCanvas
            spark={sparkInput}
            messages={chatMessages}
            chainNodes={currentProject?.nodes}
          />

          <div className="flex flex-col h-[600px] glass-card rounded-3xl overflow-hidden">
          <div className="shrink-0 flex items-center gap-3 px-6 py-5 border-b border-white/5 bg-white/5">
            <div className="w-2.5 h-2.5 rounded-full bg-dy-cyan animate-pulse" />
            <h2 className="text-base font-semibold">火花引导</h2>
            <span className="text-sm text-dy-text-muted ml-auto flex items-center gap-3">
              {currentProject?.nodes?.length ? (
                <button
                  onClick={() => {
                    setMode('editor');
                    setCurrentNodeIndex(0);
                  }}
                  className="text-dy-cyan hover:text-white text-sm font-semibold transition-colors"
                >
                  查看链式节点 →
                </button>
              ) : null}
              AI 对话中
            </span>
          </div>

          <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-5 scroll-container">
            {chatMessages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] md:max-w-lg rounded-2xl px-6 py-4 text-base leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-dy-accent text-white rounded-br-md'
                      : 'glass-card text-white rounded-bl-md'
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            ))}
            {showTyping && (
              <div className="flex justify-start">
                <div className="glass-card rounded-2xl rounded-bl-md px-6 py-4">
                  <div className="flex gap-2">
                    {[0, 1, 2].map((i) => (
                      <div
                        key={i}
                        className="w-2 h-2 rounded-full bg-dy-text-muted animate-pulse"
                        style={{ animationDelay: `${i * 0.2}s` }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {needsNodeGeneration && (
            <div className="shrink-0 px-5 pb-3">
              <button
                onClick={handleGenerateNodes}
                disabled={isSubmitting || points < 10}
                className="btn-primary w-full py-3 text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-40"
              >
                {isSubmitting ? <Loader2 size={16} className="animate-spin" /> : null}
                生成链式节点（对话已完成） -10 星尘
              </button>
            </div>
          )}

          <div className="shrink-0 p-5 border-t border-white/5 bg-white/5">
            <div className="flex gap-2 bg-white/5 rounded-2xl border border-white/10 p-1">
              <input
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleChatSubmit()}
                placeholder="回答 AI 的问题..."
                className="flex-1 bg-transparent text-white px-5 py-3.5 text-base outline-none placeholder:text-dy-text-muted"
              />
              <button
                onClick={handleChatSubmit}
                disabled={!chatInput.trim() || isSubmitting}
                className="w-11 h-11 rounded-xl bg-dy-accent flex items-center justify-center text-white disabled:opacity-30 disabled:bg-white/5 transition-all active:scale-95"
              >
                <Send size={18} />
              </button>
            </div>
          </div>
        </div>
        </div>
      )}

      {mode === 'editor' && nodes.length > 0 && currentNode && (
        <div className="space-y-8">
          <ChainFlowMap
            nodes={nodes}
            currentIndex={currentNodeIndex}
            onSelect={setCurrentNodeIndex}
          />
          <div className="glass-card rounded-3xl p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <FileText size={20} className="text-dy-cyan" />
                <span className="text-lg font-semibold">链式脚本</span>
              </div>
              <button
                onClick={handleExport}
                disabled={points < 20 || isSubmitting}
                className="btn-secondary px-5 py-2.5 text-sm font-semibold flex items-center gap-2 disabled:opacity-30"
              >
                {isSubmitting ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <Lock size={16} />
                )}
                导出完整脚本 -20
              </button>
            </div>

            <div className="flex items-center gap-3 overflow-x-auto pb-2 scroll-container">
              {nodes.map((node, idx) => (
                <button
                  key={node.id}
                  onClick={() => setCurrentNodeIndex(idx)}
                  className={`shrink-0 min-w-[80px] max-w-[160px] min-h-[44px] flex flex-col items-center justify-center gap-2 px-4 py-2 rounded-xl transition-all border ${
                    idx === currentNodeIndex
                      ? 'bg-dy-accent/15 border-dy-accent/40 text-white'
                      : 'bg-white/5 border-white/5 text-dy-text-muted hover:border-white/10'
                  }`}
                >
                  <span
                    className={`text-base font-bold ${idx === currentNodeIndex ? 'text-dy-accent' : ''}`}
                  >
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="text-sm whitespace-nowrap truncate max-w-full">{node.section}</span>
                </button>
              ))}
              <button
                onClick={() => {
                  const newNode: ChainNode = {
                    id: `node-${Date.now()}`,
                    section: '新段落',
                    script: '',
                    laughPoints: [],
                    discussHooks: [],
                    musicList: [],
                    performances: [],
                    shotNotesList: [],
                  };
                  addNode(newNode);
                  setCurrentNodeIndex(nodes.length);
                }}
                className="shrink-0 min-w-[44px] min-h-[44px] flex flex-col items-center justify-center gap-2 px-4 py-2 rounded-xl bg-white/5 border border-white/5 text-dy-text-muted hover:text-dy-accent hover:border-dy-accent/30 transition-all"
                title="添加新段落"
              >
                <span className="text-base font-bold">+</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-5">
              <div className="glass-card rounded-3xl p-8">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-dy-accent/20 to-dy-orange/20 flex items-center justify-center border border-dy-accent/20">
                      <span className="text-dy-accent font-black text-lg">
                        {String(currentNodeIndex + 1).padStart(2, '0')}
                      </span>
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-white">{currentNode.section}</h3>
                      <p className="text-sm text-dy-text-muted">
                        {nodes.length} 段中的第 {currentNodeIndex + 1} 段
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={goPrev}
                      disabled={currentNodeIndex === 0}
                      className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white disabled:opacity-30 hover:bg-white/10 transition-all"
                    >
                      <ChevronLeft size={18} />
                    </button>
                    <button
                      onClick={goNext}
                      disabled={currentNodeIndex === nodes.length - 1}
                      className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white disabled:opacity-30 hover:bg-white/10 transition-all"
                    >
                      <ChevronRight size={18} />
                    </button>
                  </div>
                </div>

                <div className="space-y-5">
                  <div>
                    <label className="flex items-center gap-2 text-sm font-bold text-dy-text-muted uppercase tracking-wider mb-3">
                      <Type size={14} />
                      脚本正文
                    </label>
                    <textarea
                      value={currentNode.script}
                      onChange={(e) => updateField('script', e.target.value)}
                      className="dy-input min-h-[140px] text-base leading-relaxed"
                    />
                  </div>

                  {currentNode.compliance && (
                    <div className="flex items-start gap-3 p-4 rounded-2xl bg-dy-orange/10 border border-dy-orange/20">
                      <AlertTriangle size={16} className="text-dy-orange shrink-0 mt-0.5" />
                      <p className="text-sm text-dy-orange">{currentNode.compliance}</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={goPrev}
                  disabled={currentNodeIndex === 0}
                  className="btn-secondary flex-1 py-4 flex items-center justify-center gap-2 disabled:opacity-30"
                >
                  <ChevronLeft size={20} />
                  上一段
                </button>
                <button
                  onClick={goNext}
                  disabled={currentNodeIndex === nodes.length - 1}
                  className={`flex-1 py-4 flex items-center justify-center gap-2 rounded-2xl font-semibold text-base ${
                    currentNodeIndex === nodes.length - 1
                      ? 'btn-secondary disabled:opacity-30'
                      : 'btn-primary'
                  }`}
                >
                  下一段
                  <ChevronRight size={20} />
                </button>
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="text-base font-bold text-dy-text-secondary flex items-center gap-2">
                <Hash size={16} />
                创作要素
              </h4>

              {[
                {
                  key: 'laughPoints',
                  label: '笑点',
                  icon: Smile,
                  color: 'text-dy-orange',
                  bg: 'bg-dy-orange/10',
                  border: 'border-dy-orange/20',
                  placeholder: '添加一个笑点...',
                },
                {
                  key: 'discussHooks',
                  label: '讨论钩子',
                  icon: MessageCircle,
                  color: 'text-dy-cyan',
                  bg: 'bg-dy-cyan/10',
                  border: 'border-dy-cyan/20',
                  placeholder: '添加一个讨论钩子...',
                },
                {
                  key: 'musicList',
                  label: '配乐',
                  icon: Music,
                  color: 'text-dy-accent',
                  bg: 'bg-dy-accent/10',
                  border: 'border-dy-accent/20',
                  placeholder: '添加一个配乐建议...',
                },
                {
                  key: 'performances',
                  label: '演绎要点',
                  icon: Volume2,
                  color: 'text-dy-gold',
                  bg: 'bg-dy-gold/10',
                  border: 'border-dy-gold/20',
                  placeholder: '添加一个演绎要点...',
                },
                {
                  key: 'shotNotesList',
                  label: '分镜构图',
                  icon: Camera,
                  color: 'text-dy-text-secondary',
                  bg: 'bg-white/5',
                  border: 'border-white/10',
                  placeholder: '添加一个分镜建议...',
                },
              ].map((field) => {
                const Icon = field.icon;
                const arr = (currentNode[field.key as keyof ChainNode] as string[]) || [];
                const isExpanded = expandedField === field.key;
                return (
                  <div
                    key={field.key}
                    className={`rounded-2xl border overflow-hidden transition-all ${field.border} ${field.bg}`}
                  >
                    <button
                      onClick={() => toggleField(field.key)}
                      className="w-full flex items-center justify-between px-5 py-4 cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <Icon size={16} className={field.color} />
                        <span className={`text-sm font-bold ${field.color}`}>{field.label}</span>
                        {arr.length > 0 && (
                          <span className="text-xs text-dy-text-muted bg-white/10 px-2 py-0.5 rounded-full">
                            {arr.length}
                          </span>
                        )}
                      </div>
                      <ChevronRight
                        size={16}
                        className={`text-dy-text-muted transition-transform ${isExpanded ? 'rotate-90' : ''}`}
                      />
                    </button>
                    {isExpanded && (
                      <div className="px-5 pb-4 space-y-3">
                        {arr.map((item, idx) => (
                          <div key={idx} className="flex items-start gap-2">
                            <textarea
                              value={item}
                              onChange={(e) =>
                                updateFieldItem(field.key as keyof ChainNode, idx, e.target.value)
                              }
                              className="flex-1 bg-white/5 rounded-xl p-3 text-sm text-white leading-relaxed resize-none outline-none border border-white/10 min-h-[60px]"
                              rows={2}
                            />
                            <button
                              onClick={() => removeFieldItem(field.key as keyof ChainNode, idx)}
                              className="shrink-0 w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-dy-text-muted hover:text-dy-accent hover:border-dy-accent/20 transition-colors"
                              title="删除"
                            >
                              <span className="text-sm font-bold">×</span>
                            </button>
                          </div>
                        ))}
                        <button
                          onClick={() =>
                            addFieldItem(field.key as keyof ChainNode, field.placeholder)
                          }
                          className="w-full py-3 rounded-xl bg-white/5 border border-white/10 text-sm text-dy-text-muted hover:text-white hover:border-white/20 transition-all flex items-center justify-center gap-2"
                        >
                          <span className="text-lg leading-none">+</span>
                          添加{field.label}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
