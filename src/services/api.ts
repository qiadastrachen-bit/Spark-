import type {
  ChainNode,
  ChatMessage,
  Draft,
  InspirationCategory,
  InspirationItem,
  PointsTransaction,
  Project,
} from '../types';

const API_BASE = '/api';

class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers || {}),
    },
  });

  if (!response.ok) {
    let detail = response.statusText;
    try {
      const body = await response.json();
      detail = body.detail || body.message || detail;
    } catch {
      /* ignore */
    }
    throw new ApiError(typeof detail === 'string' ? detail : JSON.stringify(detail), response.status);
  }

  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export interface BootstrapData {
  points: number;
  transactions: PointsTransaction[];
  inspirations: InspirationItem[];
  drafts: Draft[];
  basket: InspirationItem[];
  settings: {
    useRealAI: boolean;
    hasApiKey: boolean;
    apiBaseUrl?: string | null;
  };
  currentProject: Project | null;
}

export interface SparkGuideResult {
  message: ChatMessage;
  shouldGenerateNodes: boolean;
  nodes?: ChainNode[];
  points: number;
}

export interface PlotToChainResult {
  nodes: ChainNode[];
  points: number;
}

export interface CommentCategory {
  label: string;
  count: number;
  examples: string[];
  suggestion: string;
}

export const api = {
  health: () => request<{ status: string }>('/health'),

  bootstrap: () => request<BootstrapData>('/bootstrap'),

  getPoints: () => request<{ points: number; transactions: PointsTransaction[] }>('/points'),

  listInspirations: (category?: InspirationCategory) =>
    request<InspirationItem[]>(
      category ? `/inspirations?category=${category}` : '/inspirations'
    ),

  drawCard: (category?: InspirationCategory | null) =>
    request<{ card: InspirationItem; points: number }>('/points/draw', {
      method: 'POST',
      body: JSON.stringify({ category: category || null }),
    }),

  recharge: () =>
    request<{ success: boolean; points: number; transaction?: PointsTransaction }>(
      '/points/recharge',
      { method: 'POST' }
    ),

  getBasket: () => request<{ basket: InspirationItem[] }>('/basket'),

  updateBasket: (basket: InspirationItem[]) =>
    request<{ basket: InspirationItem[] }>('/basket', {
      method: 'PUT',
      body: JSON.stringify({ basket }),
    }),

  listDrafts: () => request<Draft[]>('/projects'),

  getProject: (id: string) => request<Project>(`/projects/${id}`),

  createProject: (data: {
    title: string;
    mode: 'spark' | 'plot';
    pickedInspirationIds: string[];
    nodes?: ChainNode[];
  }) =>
    request<Project>('/projects', {
      method: 'POST',
      body: JSON.stringify({
        title: data.title,
        mode: data.mode,
        pickedInspirationIds: data.pickedInspirationIds,
        nodes: data.nodes || [],
      }),
    }),

  updateProject: (
    id: string,
    data: {
      title?: string;
      nodes?: ChainNode[];
      pickedInspirationIds?: string[];
    }
  ) =>
    request<Project>(`/projects/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  exportProject: (id: string) =>
    request<{ draft: Draft; points: number }>(`/projects/${id}/export`, {
      method: 'POST',
    }),

  sparkGuide: (data: {
    spark: string;
    chatHistory: ChatMessage[];
    basketItems: InspirationItem[];
    userMessage?: string;
  }) =>
    request<SparkGuideResult>('/ai/spark-guide', {
      method: 'POST',
      body: JSON.stringify({
        spark: data.spark,
        chatHistory: data.chatHistory,
        basketItems: data.basketItems,
        userMessage: data.userMessage,
      }),
    }),

  plotToChain: (data: { plotText: string; basketItems: InspirationItem[] }) =>
    request<PlotToChainResult>('/ai/plot-to-chain', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  commentParse: (videoUrl: string) =>
    request<{ categories: CommentCategory[]; totalComments: number }>(
      '/ai/comment-parse',
      {
        method: 'POST',
        body: JSON.stringify({ videoUrl }),
      }
    ),

  getSettings: () =>
    request<{ useRealAI: boolean; hasApiKey: boolean; apiBaseUrl?: string | null }>(
      '/settings'
    ),

  updateSettings: (data: {
    useRealAI?: boolean;
    apiKey?: string;
    apiBaseUrl?: string;
  }) =>
    request<{ useRealAI: boolean; hasApiKey: boolean; apiBaseUrl?: string | null }>(
      '/settings',
      {
        method: 'PUT',
        body: JSON.stringify(data),
      }
    ),
};

export { ApiError };
