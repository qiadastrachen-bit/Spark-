import { ChainNode } from '../types';

interface ChainFlowMapProps {
  nodes: ChainNode[];
  currentIndex: number;
  onSelect: (index: number) => void;
}

export default function ChainFlowMap({ nodes, currentIndex, onSelect }: ChainFlowMapProps) {
  if (nodes.length === 0) return null;

  return (
    <div className="glass-card rounded-3xl p-6">
      <div className="flex items-center gap-2 mb-4">
        <span className="text-sm font-semibold text-white">节点关系图</span>
        <span className="text-xs text-dy-text-muted">点击节点跳转编辑</span>
      </div>
      <div className="flex items-center gap-2 overflow-x-auto scroll-container pb-2">
        {nodes.map((node, idx) => (
          <div key={node.id} className="flex items-center shrink-0">
            <button
              onClick={() => onSelect(idx)}
              className={`min-w-[120px] max-w-[180px] px-4 py-3 rounded-2xl border text-left transition-all ${
                idx === currentIndex
                  ? 'bg-dy-accent/15 border-dy-accent/40 shadow-lg shadow-dy-accent/10'
                  : 'bg-white/5 border-white/10 hover:border-white/20'
              }`}
            >
              <p className="text-xs font-bold text-dy-accent mb-1">
                {String(idx + 1).padStart(2, '0')}
              </p>
              <p className="text-sm font-semibold text-white truncate">{node.section}</p>
              <p className="text-xs text-dy-text-muted mt-1 line-clamp-2 leading-relaxed">
                {node.script || '待填写脚本…'}
              </p>
            </button>
            {idx < nodes.length - 1 && (
              <div className="flex items-center px-2 text-dy-text-muted">
                <div className="w-6 h-px bg-white/20" />
                <span className="text-xs mx-1">→</span>
                <div className="w-6 h-px bg-white/20" />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
