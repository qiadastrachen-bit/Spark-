export type InspirationCategory = 'comment' | 'topic' | 'structure' | 'shot' | 'music' | 'hook';

export interface InspirationItem {
  id: string;
  category: InspirationCategory;
  title: string;
  content: string;
  tags: string[];
  source?: string;
  used?: number;
}

export interface ChainNode {
  id: string;
  section: string;
  script: string;
  laughPoints: string[];
  discussHooks: string[];
  musicList: string[];
  performances: string[];
  shotNotesList: string[];
  compliance?: string;
}

export interface Project {
  id: string;
  title: string;
  mode: 'spark' | 'plot';
  pickedInspirationIds: string[];
  nodes: ChainNode[];
  createdAt: number;
  updatedAt: number;
  exported?: boolean;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  type?: 'question' | 'suggestion' | 'recommendation';
  recommendations?: InspirationItem[];
}

export interface MindMapNode {
  id: string;
  label: string;
  question?: string;
  recommendation?: InspirationItem;
  children?: MindMapNode[];
  expanded?: boolean;
}

export type TabType = 'inspiration' | 'create' | 'me';

export type DrawState = 'idle' | 'shuffling' | 'revealed';

export interface PointsTransaction {
  id: string;
  amount: number;
  reason: string;
  timestamp: number;
}

export interface Draft {
  id: string;
  title: string;
  preview: string;
  updatedAt: number;
  nodeCount: number;
  nodes: ChainNode[];
}
