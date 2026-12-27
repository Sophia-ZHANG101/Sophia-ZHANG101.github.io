import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { COMPLIANCE_ALERTS, WORK_TASKS } from '../data/home';
import { DEFAULT_FOCUS_MARKETS } from '../data/markets';
import { buildDraft, SEED_DRAFTS } from '../data/drafts';
import { getAssessment, getLanguages } from '../data/assessments';
import { makeDocs, makeRelatedFiles, SEED_SKUS } from '../data/skus';
import type { Draft, RelatedFile, ScheduledAction, Sku, Theme, Tone } from '../types';

interface PersistedState {
  theme: Theme;
  skus: Sku[];
  drafts: Draft[];
  draftHistory: Draft[];
  focusMarkets: string[];
  scheduledActions: ScheduledAction[];
  ignoredChanges: string[];
  evaluationTimes: Record<string, string>;
}

export interface Toast {
  id: number;
  message: string;
  tone: 'success' | 'info' | 'warn';
}

interface NewSkuInput {
  name: string;
  category: string;
  fiber: string;
  weight: string;
  size: string;
  color: string;
  usage: string;
  description: string;
  markets: string[];
}

interface AppStoreValue extends PersistedState {
  toasts: Toast[];
  toast: (message: string, tone?: Toast['tone']) => void;
  dismissToast: (id: number) => void;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
  addSku: (input: NewSkuInput) => Sku;
  updateSku: (id: string, patch: Partial<Sku>) => void;
  addRelatedFile: (skuId: string, file: RelatedFile) => void;
  saveDraft: (id: string, patch: Pick<Draft, 'title' | 'body'>) => void;
  createDraft: (skuId: string, market: string, language: string, type: Draft['type']) => Draft;
  submitDraft: (id: string) => void;
  setFocusMarkets: (markets: string[]) => void;
  scheduleAction: (action: ScheduledAction) => void;
  ignoreChange: (changeId: string) => void;
  restoreChange: (changeId: string) => void;
  evaluate: (skuId: string, market: string) => void;
  resetDemo: () => void;
}

const STORAGE_KEY = 'jieleya-compliance-demo-v1';

function seedState(): PersistedState {
  return {
    theme: 'light',
    skus: structuredClone(SEED_SKUS),
    drafts: structuredClone(SEED_DRAFTS),
    draftHistory: [],
    focusMarkets: [...DEFAULT_FOCUS_MARKETS],
    scheduledActions: [],
    ignoredChanges: [],
    evaluationTimes: {},
  };
}

function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return seedState();
    // Migrate the demo profile name for browsers that already saved the earlier seed state.
    const migratedRaw = raw.replaceAll('林夏', 'SophiaZ');
    const parsed = JSON.parse(migratedRaw) as Partial<PersistedState>;
    const base = seedState();
    return {
      ...base,
      ...parsed,
      skus: Array.isArray(parsed.skus) && parsed.skus.length ? parsed.skus : base.skus,
      drafts: Array.isArray(parsed.drafts) ? parsed.drafts : base.drafts,
      draftHistory: Array.isArray(parsed.draftHistory) ? parsed.draftHistory : [],
      focusMarkets: Array.isArray(parsed.focusMarkets) && parsed.focusMarkets.length ? parsed.focusMarkets : base.focusMarkets,
      scheduledActions: Array.isArray(parsed.scheduledActions) ? parsed.scheduledActions : [],
      ignoredChanges: Array.isArray(parsed.ignoredChanges) ? parsed.ignoredChanges : [],
      evaluationTimes: parsed.evaluationTimes && typeof parsed.evaluationTimes === 'object' ? parsed.evaluationTimes : {},
    };
  } catch {
    return seedState();
  }
}

function formatNow() {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}/${pad(now.getMonth() + 1)}/${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
}

function dateOnlyNow() {
  return formatNow().slice(0, 10).replaceAll('/', '-');
}

const AppStoreContext = createContext<AppStoreValue | null>(null);

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PersistedState>(() => loadState());
  const [toasts, setToasts] = useState<Toast[]>([]);
  const toastId = useRef(0);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // A storage quota failure should not break the working demo.
    }
  }, [state]);

  useEffect(() => {
    document.documentElement.dataset.theme = state.theme;
    document.documentElement.style.colorScheme = state.theme;
  }, [state.theme]);

  useEffect(() => {
    return () => timers.current.forEach((id) => window.clearTimeout(id));
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((current) => current.filter((t) => t.id !== id));
  }, []);

  const toast = useCallback(
    (message: string, tone: Toast['tone'] = 'success') => {
      const id = ++toastId.current;
      setToasts((current) => [...current.slice(-2), { id, message, tone }]);
      const timer = window.setTimeout(() => dismissToast(id), 3600);
      timers.current.push(timer);
    },
    [dismissToast],
  );

  const setTheme = useCallback((theme: Theme) => {
    setState((current) => ({ ...current, theme }));
  }, []);

  const toggleTheme = useCallback(() => {
    setState((current) => ({ ...current, theme: current.theme === 'light' ? 'dark' : 'light' }));
  }, []);

  const addSku = useCallback((input: NewSkuInput) => {
    const now = new Date();
    const id = `JLY-NEW-${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}-${String(Math.floor(Math.random() * 900) + 100)}`;
    const sku: Sku = {
      id,
      name: input.name.trim(),
      category: input.category.trim() || '毛巾',
      fiber: input.fiber.trim() || '100% 棉',
      weight: input.weight.trim() || '待补充',
      size: input.size.trim() || '待补充',
      color: input.color.trim() || '待补充',
      usage: input.usage.trim() || '日常使用',
      description: input.description.trim() || '新建产品，请在使用评估前补充完整资料。',
      markets: input.markets.length ? input.markets : ['AU', 'MY'],
      status: '尚未评估',
      updatedAt: dateOnlyNow(),
      illustration: 'towel-cream',
      docs: makeDocs(id, '1.0'),
      relatedFiles: makeRelatedFiles(id),
      owner: 'SophiaZ',
      labelVersion: 'v1',
    };
    setState((current) => ({ ...current, skus: [sku, ...current.skus] }));
    return sku;
  }, []);

  const updateSku = useCallback((id: string, patch: Partial<Sku>) => {
    setState((current) => ({
      ...current,
      skus: current.skus.map((sku) =>
        sku.id === id ? { ...sku, ...patch, updatedAt: dateOnlyNow() } : sku,
      ),
    }));
  }, []);

  const addRelatedFile = useCallback((skuId: string, file: RelatedFile) => {
    setState((current) => ({
      ...current,
      skus: current.skus.map((sku) =>
        sku.id === skuId
          ? { ...sku, relatedFiles: [file, ...sku.relatedFiles], updatedAt: dateOnlyNow() }
          : sku,
      ),
    }));
  }, []);

  const saveDraft = useCallback((id: string, patch: Pick<Draft, 'title' | 'body'>) => {
    setState((current) => {
      const found = current.drafts.find((d) => d.id === id);
      if (!found) return current;
      const snapshot: Draft = { ...found, updatedAt: formatNow() };
      const updated: Draft = {
        ...found,
        ...patch,
        version: Number((found.version + 0.1).toFixed(1)),
        updatedAt: formatNow(),
        updatedBy: 'SophiaZ',
        status: found.status === '已复核' ? '草稿' : found.status,
      };
      return {
        ...current,
        drafts: current.drafts.map((d) => (d.id === id ? updated : d)),
        draftHistory: [snapshot, ...current.draftHistory].slice(0, 40),
      };
    });
  }, []);

  const createDraft = useCallback(
    (skuId: string, market: string, language: string, type: Draft['type']) => {
      const sku = state.skus.find((s) => s.id === skuId) ?? state.skus[0];
      const latest = state.drafts
        .filter((d) => d.skuId === skuId && d.market === market && d.language === language && d.type === type)
        .reduce((max, d) => Math.max(max, d.version), 0);
      const newDraft: Draft = {
        id: `draft-${market.toLowerCase()}-${language}-${type}-${Date.now().toString(36)}`,
        skuId,
        market,
        language,
        ...buildDraft(sku, market, language, type, latest + 0.1),
        version: Number((latest + 0.1).toFixed(1)),
        updatedAt: formatNow(),
        updatedBy: 'SophiaZ',
      };
      setState((current) => ({ ...current, drafts: [newDraft, ...current.drafts] }));
      return newDraft;
    },
    [state.skus, state.drafts],
  );

  const submitDraft = useCallback((id: string) => {
    setState((current) => ({
      ...current,
      drafts: current.drafts.map((d) =>
        d.id === id ? { ...d, status: '待复核', updatedAt: formatNow(), updatedBy: 'SophiaZ' } : d,
      ),
    }));
  }, []);

  const setFocusMarkets = useCallback((markets: string[]) => {
    setState((current) => ({ ...current, focusMarkets: markets }));
  }, []);

  const scheduleAction = useCallback((action: ScheduledAction) => {
    setState((current) => ({
      ...current,
      scheduledActions: [
        ...current.scheduledActions.filter((i) => i.changeId !== action.changeId),
        action,
      ],
    }));
  }, []);

  const ignoreChange = useCallback((changeId: string) => {
    setState((current) => ({
      ...current,
      ignoredChanges: [...new Set([...current.ignoredChanges, changeId])],
    }));
  }, []);

  const restoreChange = useCallback((changeId: string) => {
    setState((current) => ({ ...current, ignoredChanges: current.ignoredChanges.filter((id) => id !== changeId) }));
  }, []);

  const evaluate = useCallback((skuId: string, market: string) => {
    setState((current) => ({
      ...current,
      evaluationTimes: { ...current.evaluationTimes, [`${skuId}:${market}`]: formatNow() },
      skus: current.skus.map((sku) =>
        sku.id === skuId && sku.status === '尚未评估'
          ? { ...sku, status: '待补资料', updatedAt: dateOnlyNow() }
          : sku,
      ),
    }));
  }, []);

  const resetDemo = useCallback(() => {
    const fresh = seedState();
    fresh.theme = state.theme;
    setState(fresh);
    toast('演示数据已重置', 'info');
  }, [state.theme, toast]);

  const value = useMemo<AppStoreValue>(
    () => ({
      ...state,
      toasts,
      toast,
      dismissToast,
      setTheme,
      toggleTheme,
      addSku,
      updateSku,
      addRelatedFile,
      saveDraft,
      createDraft,
      submitDraft,
      setFocusMarkets,
      scheduleAction,
      ignoreChange,
      restoreChange,
      evaluate,
      resetDemo,
    }),
    [
      state,
      toasts,
      toast,
      dismissToast,
      setTheme,
      toggleTheme,
      addSku,
      updateSku,
      addRelatedFile,
      saveDraft,
      createDraft,
      submitDraft,
      setFocusMarkets,
      scheduleAction,
      ignoreChange,
      restoreChange,
      evaluate,
      resetDemo,
    ],
  );

  return <AppStoreContext.Provider value={value}>{children}</AppStoreContext.Provider>;
}

export function useAppStore() {
  const ctx = useContext(AppStoreContext);
  if (!ctx) throw new Error('useAppStore must be used inside AppStoreProvider');
  return ctx;
}

export function useSkuLookup() {
  const { skus } = useAppStore();
  return { skus, getSku: (id?: string) => skus.find((s) => s.id === id) ?? skus[0] };
}

export function useGreetingText() {
  return useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 6) return '夜深了';
    if (hour < 12) return '上午好';
    if (hour < 18) return '下午好';
    return '晚上好';
  }, []);
}

export const getAssessmentFor = (skuId: string, market: string, time?: string) => {
  const assessment = getAssessment(market);
  return time ? { ...assessment, evaluatedAt: time } : assessment;
};

export const languageLabel = (market: string, language: string) =>
  getLanguages(market).find((l) => l.code === language)?.label ?? language;

export const allTaskStats = () => ({
  total: WORK_TASKS.length,
  high: WORK_TASKS.filter((t) => t.priority === '高').length,
  reminders: COMPLIANCE_ALERTS.length,
});

export type { PersistedState, NewSkuInput };
