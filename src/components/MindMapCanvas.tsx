import { GitBranch, Sparkles, MessageCircle, User } from 'lucide-react';
import { ChatMessage, ChainNode } from '../types';

interface MindMapCanvasProps {
  spark: string;
  messages: ChatMessage[];
  chainNodes?: ChainNode[];
}

type MapNode = {
  id: string;
  label: string;
  kind: 'root' | 'question' | 'user' | 'chain';
  section?: string;
};

function buildMapNodes(spark: string, messages: ChatMessage[], chainNodes: ChainNode[]): MapNode[] {
  const nodes: MapNode[] = [
    { id: 'root', label: spark || '你的火花', kind: 'root' },
  ];

  messages.forEach((msg) => {
    if (msg.role === 'assistant') {
      nodes.push({
        id: msg.id,
        label: msg.content.length > 72 ? `${msg.content.slice(0, 72)}…` : msg.content,
        kind: 'question',
      });
    } else {
      nodes.push({
        id: msg.id,
        label: msg.content.length > 48 ? `${msg.content.slice(0, 48)}…` : msg.content,
        kind: 'user',
      });
    }
  });

  chainNodes.forEach((node, idx) => {
    nodes.push({
      id: node.id,
      label: node.script ? node.script.slice(0, 56) + (node.script.length > 56 ? '…' : '') : node.section,
      kind: 'chain',
      section: node.section || `段落 ${idx + 1}`,
    });
  });

  return nodes;
}

const kindStyle = {
  root: {
    border: 'border-dy-accent/40',
    bg: 'bg-dy-accent/10',
    icon: Sparkles,
    iconColor: 'text-dy-accent',
    badge: '火花',
  },
  question: {
    border: 'border-dy-cyan/30',
    bg: 'bg-dy-cyan/5',
    icon: MessageCircle,
    iconColor: 'text-dy-cyan',
    badge: 'AI 引导',
  },
  user: {
    border: 'border-white/15',
    bg: 'bg-white/5',
    icon: User,
    iconColor: 'text-white',
    badge: '你的回答',
  },
  chain: {
    border: 'border-dy-gold/30',
    bg: 'bg-dy-gold/5',
    icon: GitBranch,
    iconColor: 'text-dy-gold',
    badge: '链式节点',
  },
};

export default function MindMapCanvas({ spark, messages, chainNodes = [] }: MindMapCanvasProps) {
  const nodes = buildMapNodes(spark, messages, chainNodes);

  return (
    <div className="glass-card rounded-3xl p-6 h-[600px] flex flex-col overflow-hidden">
      <div className="flex items-center justify-between mb-4 shrink-0">
        <div className="flex items-center gap-2">
          <GitBranch size={18} className="text-dy-cyan" />
          <h3 className="text-base font-semibold text-white">创作逻辑图</h3>
        </div>
        <span className="text-xs text-dy-text-muted">{nodes.length} 个节点</span>
      </div>

      <div className="flex-1 overflow-y-auto scroll-container pr-2">
        <div className="relative pl-4">
          {nodes.map((node, idx) => {
            const style = kindStyle[node.kind];
            const Icon = style.icon;
            const isLast = idx === nodes.length - 1;

            return (
              <div key={node.id} className="relative pb-6 last:pb-0">
                {!isLast && (
                  <div
                    className="absolute left-[15px] top-8 bottom-0 w-px bg-gradient-to-b from-white/20 to-white/5"
                    aria-hidden
                  />
                )}
                <div className="flex gap-4 items-start">
                  <div
                    className={`shrink-0 w-8 h-8 rounded-xl flex items-center justify-center border ${style.border} ${style.bg}`}
                  >
                    <Icon size={14} className={style.iconColor} />
                  </div>
                  <div
                    className={`flex-1 min-w-0 rounded-2xl border p-4 ${style.border} ${style.bg} animate-fade-in-up`}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-xs font-semibold uppercase tracking-wider text-dy-text-muted">
                        {node.kind === 'chain' ? node.section : style.badge}
                      </span>
                      {node.kind === 'chain' && (
                        <span className="text-xs text-dy-gold font-mono">
                          {String(idx).padStart(2, '0')}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-white leading-relaxed">{node.label}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {chainNodes.length > 0 && (
        <div className="shrink-0 mt-4 pt-4 border-t border-white/5">
          <p className="text-xs text-dy-text-muted mb-2">链式节点预览</p>
          <div className="flex gap-2 overflow-x-auto scroll-container pb-1">
            {chainNodes.map((node, idx) => (
              <div
                key={node.id}
                className="shrink-0 flex items-center gap-2 px-3 py-2 rounded-xl bg-white/5 border border-white/10"
              >
                <span className="text-xs font-bold text-dy-accent">{idx + 1}</span>
                <span className="text-xs text-white whitespace-nowrap">{node.section}</span>
                {idx < chainNodes.length - 1 && (
                  <span className="text-dy-text-muted text-xs">→</span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
