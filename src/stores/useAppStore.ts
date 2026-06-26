import { create } from 'zustand';
import {
  TabType,
  DrawState,
  InspirationItem,
  Project,
  ChainNode,
  PointsTransaction,
  Draft,
  ChatMessage,
  InspirationCategory,
} from '../types';
import { api, ApiError } from '../services/api';
import {
  CATEGORY_LABELS,
  CATEGORY_COLORS,
  MOCK_INSPIRATIONS,
  MOCK_DRAFTS,
  MOCK_TRANSACTIONS,
} from '../stores/mockData';
import {
  createLocalProject,
  exportLocalDraft,
  mockRecharge,
  runPlotToChainOffline,
  runSparkGuideOffline,
} from '../stores/offlineDemo';

export { CATEGORY_LABELS, CATEGORY_COLORS };

let basketSyncTimer: ReturnType<typeof setTimeout> | null = null;
let projectSyncTimer: ReturnType<typeof setTimeout> | null = null;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const pickInspiration = (
  inspirations: InspirationItem[],
  category: InspirationCategory | null
): InspirationItem | null => {
  const pool = category ? inspirations.filter((i) => i.category === category) : inspirations;
  const source = pool.length > 0 ? pool : inspirations;
  if (source.length === 0) return null;
  return source[Math.floor(Math.random() * source.length)];
};

interface AppState {
  isHydrated: boolean;
  isLoading: boolean;
  apiOnline: boolean;
  toast: { message: string; type: 'success' | 'error' | 'info' } | null;

  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;

  points: number;
  transactions: PointsTransaction[];
  addPoints: (amount: number) => Promise<void>;
  recharge: () => Promise<void>;

  basket: InspirationItem[];
  addToBasket: (item: InspirationItem) => void;
  removeFromBasket: (id: string) => void;
  isInBasket: (id: string) => boolean;
  basketOpen: boolean;
  setBasketOpen: (open: boolean) => void;
  syncBasket: () => Promise<void>;

  inspirations: InspirationItem[];
  drawCategory: string | null;
  setDrawCategory: (cat: string | null) => void;
  drawState: DrawState;
  setDrawState: (state: DrawState) => void;
  drawnCard: InspirationItem | null;
  setDrawnCard: (card: InspirationItem | null) => void;
  drawCard: () => Promise<void>;

  currentProject: Project | null;
  setCurrentProject: (project: Project | null) => void;
  createProject: (title: string, mode: 'spark' | 'plot', nodes?: ChainNode[]) => Promise<Project | null>;
  updateNodes: (nodes: ChainNode[]) => void;
  addNode: (node: ChainNode) => void;
  updateNode: (id: string, updates: Partial<ChainNode>) => void;
  persistProject: () => Promise<void>;
  exportProject: () => Promise<boolean>;

  chatMessages: ChatMessage[];
  addChatMessage: (msg: ChatMessage) => void;
  clearChat: () => void;
  sparkInput: string;
  setSparkInput: (input: string) => void;
  sparkGuide: (userMessage?: string) => Promise<void>;
  plotToChain: (plotText: string) => Promise<ChainNode[] | null>;

  drafts: Draft[];
  loadDraft: (draft: Draft) => void;
  refreshDrafts: () => Promise<void>;

  useRealAI: boolean;
  hasApiKey: boolean;
  apiBaseUrl: string;
  setUseRealAI: (val: boolean) => Promise<void>;
  saveApiSettings: (apiKey: string, apiBaseUrl: string) => Promise<void>;

  bootstrap: () => Promise<void>;
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  clearToast: () => void;
}

const scheduleBasketSync = (get: () => AppState) => {
  if (basketSyncTimer) clearTimeout(basketSyncTimer);
  basketSyncTimer = setTimeout(() => {
    get().syncBasket().catch(() => undefined);
  }, 400);
};

const scheduleProjectSync = (get: () => AppState) => {
  if (projectSyncTimer) clearTimeout(projectSyncTimer);
  projectSyncTimer = setTimeout(() => {
    get().persistProject().catch(() => undefined);
  }, 600);
};

export const useAppStore = create<AppState>((set, get) => ({
  isHydrated: false,
  isLoading: false,
  apiOnline: false,
  toast: null,

  activeTab: 'inspiration',
  setActiveTab: (tab) => set({ activeTab: tab }),

  points: 120,
  transactions: [],
  addPoints: async () => {
    await get().recharge();
  },
  recharge: async () => {
    if (!get().apiOnline) {
      const res = mockRecharge(get().points);
      set((s) => ({
        points: res.points,
        transactions: [res.transaction, ...s.transactions],
      }));
      get().showToast('充值成功 +50 星尘', 'success');
      return;
    }
    try {
      const res = await api.recharge();
      set((s) => ({
        points: res.points,
        transactions: res.transaction ? [res.transaction, ...s.transactions] : s.transactions,
      }));
      get().showToast('充值成功 +50 星尘', 'success');
    } catch (e) {
      get().showToast(e instanceof ApiError ? e.message : '充值失败', 'error');
    }
  },

  basket: [],
  addToBasket: (item) => {
    if (get().isInBasket(item.id)) return;
    set((state) => ({ basket: [...state.basket, item] }));
    scheduleBasketSync(get);
    get().showToast('已收入灵感篮', 'success');
  },
  removeFromBasket: (id) => {
    set((state) => ({ basket: state.basket.filter((i) => i.id !== id) }));
    scheduleBasketSync(get);
  },
  isInBasket: (id) => get().basket.some((i) => i.id === id),
  basketOpen: false,
  setBasketOpen: (open) => set({ basketOpen: open }),
  syncBasket: async () => {
    if (!get().apiOnline) return;
    const basket = get().basket;
    await api.updateBasket(basket);
  },

  inspirations: [],
  drawCategory: null,
  setDrawCategory: (cat) => set({ drawCategory: cat }),
  drawState: 'idle',
  setDrawState: (state) => set({ drawState: state }),
  drawnCard: null,
  setDrawnCard: (card) => set({ drawnCard: card }),
  drawCard: async () => {
    const state = get();
    if (state.points < 5) {
      get().showToast('星尘不足', 'error');
      return;
    }
    set({ drawState: 'shuffling', drawnCard: null });
    await sleep(900);
    try {
      const category = state.drawCategory as InspirationCategory | null;
      const res = await api.drawCard(category);
      set({
        drawState: 'revealed',
        drawnCard: res.card,
        points: res.points,
      });
      const pts = await api.getPoints();
      set({ points: pts.points, transactions: pts.transactions });
    } catch {
      const inspirations =
        get().inspirations.length > 0 ? get().inspirations : MOCK_INSPIRATIONS;
      const category = get().drawCategory as InspirationCategory | null;
      const card = pickInspiration(inspirations, category);
      if (!card) {
        set({ drawState: 'idle', drawnCard: null });
        get().showToast('暂无可用灵感', 'error');
        return;
      }
      set({
        drawState: 'revealed',
        drawnCard: card,
        points: get().points - 5,
        apiOnline: false,
        inspirations: inspirations.length > 0 ? inspirations : MOCK_INSPIRATIONS,
      });
    }
  },

  currentProject: null,
  setCurrentProject: (project) => set({ currentProject: project }),
  createProject: async (title, mode, nodes = []) => {
    if (!get().apiOnline) {
      const project = createLocalProject(
        title,
        mode,
        get().basket.map((i) => i.id),
        nodes
      );
      set({ currentProject: project });
      return project;
    }
    try {
      const project = await api.createProject({
        title,
        mode,
        pickedInspirationIds: get().basket.map((i) => i.id),
        nodes,
      });
      set({ currentProject: project });
      return project;
    } catch (e) {
      get().showToast(e instanceof ApiError ? e.message : '创建项目失败', 'error');
      return null;
    }
  },
  updateNodes: (nodes) => {
    set((state) => ({
      currentProject: state.currentProject
        ? { ...state.currentProject, nodes, updatedAt: Date.now() }
        : null,
    }));
    scheduleProjectSync(get);
  },
  addNode: (node) => {
    set((state) => ({
      currentProject: state.currentProject
        ? {
            ...state.currentProject,
            nodes: [...state.currentProject.nodes, node],
            updatedAt: Date.now(),
          }
        : null,
    }));
    scheduleProjectSync(get);
  },
  updateNode: (id, updates) => {
    set((state) => ({
      currentProject: state.currentProject
        ? {
            ...state.currentProject,
            nodes: state.currentProject.nodes.map((n) =>
              n.id === id ? { ...n, ...updates } : n
            ),
            updatedAt: Date.now(),
          }
        : null,
    }));
    scheduleProjectSync(get);
  },
  persistProject: async () => {
    const project = get().currentProject;
    if (!project || !get().apiOnline) return;
    try {
      const updated = await api.updateProject(project.id, {
        title: project.title,
        nodes: project.nodes,
        pickedInspirationIds: project.pickedInspirationIds,
      });
      set({ currentProject: updated });
    } catch {
      /* silent debounce */
    }
  },
  exportProject: async () => {
    const project = get().currentProject;
    if (!project) return false;
    if (get().points < 20) {
      get().showToast('星尘不足，无法导出', 'error');
      return false;
    }
    if (!get().apiOnline) {
      const draft = exportLocalDraft(project);
      set({
        points: get().points - 20,
        drafts: [draft, ...get().drafts.filter((d) => d.id !== draft.id)],
        currentProject: { ...project, exported: true },
      });
      get().showToast('脚本已导出到草稿', 'success');
      return true;
    }
    try {
      await get().persistProject();
      const { draft, points } = await api.exportProject(project.id);
      const data = await api.bootstrap();
      set({
        points,
        transactions: data.transactions,
        drafts: [draft, ...data.drafts.filter((d) => d.id !== draft.id)],
        currentProject: { ...project, exported: true },
      });
      get().showToast('脚本已导出到草稿', 'success');
      return true;
    } catch (e) {
      get().showToast(e instanceof ApiError ? e.message : '导出失败', 'error');
      return false;
    }
  },

  chatMessages: [],
  addChatMessage: (msg) =>
    set((state) => ({ chatMessages: [...state.chatMessages, msg] })),
  clearChat: () => set({ chatMessages: [] }),
  sparkInput: '',
  setSparkInput: (input) => set({ sparkInput: input }),
  sparkGuide: async (userMessage) => {
    const spark = get().sparkInput.trim();
    if (!spark && !userMessage) return;
    set({ isLoading: true });

    if (!get().apiOnline) {
      await sleep(600);
      const res = runSparkGuideOffline(spark, get().chatMessages, get().basket);
      set((s) => ({
        points: Math.max(0, s.points - res.cost),
        chatMessages: [...s.chatMessages, res.message],
        isLoading: false,
      }));
      if (res.shouldGenerateNodes && res.nodes) {
        const project = get().currentProject;
        if (project) {
          set({
            currentProject: {
              ...project,
              nodes: res.nodes,
              updatedAt: Date.now(),
            },
          });
        } else {
          await get().createProject(spark.slice(0, 20), 'spark', res.nodes);
        }
      }
      return;
    }

    try {
      const res = await api.sparkGuide({
        spark,
        chatHistory: get().chatMessages,
        basketItems: get().basket,
        userMessage,
      });
      set((s) => ({
        points: res.points,
        chatMessages: [...s.chatMessages, res.message],
        isLoading: false,
      }));
      const pts = await api.getPoints();
      set({ points: pts.points, transactions: pts.transactions });
      if (res.shouldGenerateNodes && res.nodes) {
        const project = get().currentProject;
        if (project) {
          const updated = await api.updateProject(project.id, { nodes: res.nodes });
          set({ currentProject: updated });
        } else {
          await get().createProject(spark.slice(0, 20), 'spark', res.nodes);
        }
      }
    } catch (e) {
      set({ isLoading: false });
      get().showToast(e instanceof ApiError ? e.message : '火花引导失败', 'error');
    }
  },
  plotToChain: async (plotText) => {
    set({ isLoading: true });

    if (!get().apiOnline) {
      await sleep(700);
      const res = runPlotToChainOffline(plotText, get().basket);
      set({ points: Math.max(0, get().points - res.cost), isLoading: false });
      return res.nodes;
    }

    try {
      const res = await api.plotToChain({
        plotText,
        basketItems: get().basket,
      });
      set({ points: res.points, isLoading: false });
      const pts = await api.getPoints();
      set({ points: pts.points, transactions: pts.transactions });
      return res.nodes;
    } catch (e) {
      set({ isLoading: false });
      get().showToast(e instanceof ApiError ? e.message : '剧情整理失败', 'error');
      return null;
    }
  },

  drafts: [],
  loadDraft: (draft) => {
    const project: Project = {
      id: draft.id,
      title: draft.title,
      mode: 'plot',
      pickedInspirationIds: [],
      nodes: draft.nodes,
      createdAt: draft.updatedAt,
      updatedAt: Date.now(),
      exported: true,
    };
    set({ currentProject: project, chatMessages: [], sparkInput: '' });
  },
  refreshDrafts: async () => {
    try {
      const drafts = await api.listDrafts();
      set({ drafts });
    } catch {
      /* ignore */
    }
  },

  useRealAI: false,
  hasApiKey: false,
  apiBaseUrl: '',
  setUseRealAI: async (val) => {
    try {
      const settings = await api.updateSettings({ useRealAI: val });
      set({
        useRealAI: settings.useRealAI,
        hasApiKey: settings.hasApiKey,
        apiBaseUrl: settings.apiBaseUrl || '',
      });
      get().showToast(val ? '已切换真实 AI' : '已切换 Demo 模拟', 'info');
    } catch (e) {
      get().showToast(e instanceof ApiError ? e.message : '设置失败', 'error');
    }
  },
  saveApiSettings: async (apiKey, apiBaseUrl) => {
    try {
      const settings = await api.updateSettings({
        apiKey: apiKey.trim() || undefined,
        apiBaseUrl: apiBaseUrl.trim() || undefined,
      });
      set({
        hasApiKey: settings.hasApiKey,
        apiBaseUrl: settings.apiBaseUrl || '',
      });
      get().showToast('API 配置已保存', 'success');
    } catch (e) {
      get().showToast(e instanceof ApiError ? e.message : '保存失败', 'error');
    }
  },

  bootstrap: async () => {
    set({ isLoading: true });
    try {
      const data = await api.bootstrap();
      set({
        isHydrated: true,
        isLoading: false,
        apiOnline: true,
        points: data.points,
        transactions: data.transactions,
        inspirations: data.inspirations,
        drafts: data.drafts,
        basket: data.basket,
        useRealAI: data.settings.useRealAI,
        hasApiKey: data.settings.hasApiKey,
        apiBaseUrl: data.settings.apiBaseUrl || '',
        currentProject: data.currentProject,
      });
    } catch {
      set({
        isHydrated: true,
        isLoading: false,
        apiOnline: false,
        points: 120,
        transactions: MOCK_TRANSACTIONS,
        inspirations: MOCK_INSPIRATIONS,
        drafts: MOCK_DRAFTS,
      });
      get().showToast('预览 Demo 模式，可直接体验全部功能', 'info');
    }
  },

  showToast: (message, type = 'info') => set({ toast: { message, type } }),
  clearToast: () => set({ toast: null }),
}));
