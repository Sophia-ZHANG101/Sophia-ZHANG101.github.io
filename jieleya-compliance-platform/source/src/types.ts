export type Theme = 'light' | 'dark';
export type Tone = 'green' | 'amber' | 'red' | 'blue' | 'gray' | 'neutral';
export type SkuStatus = '存在待补资料' | '待补资料' | '尚未评估';
export type IllustrationVariant =
  | 'towel-cream'
  | 'towel-blue'
  | 'towel-sage'
  | 'towel-gift'
  | 'towel-kids'
  | 'towel-letter'
  | 'wipes'
  | 'towel-white';

export interface SkuDoc {
  label: '规格书' | 'BOM' | '检测报告';
  fileName: string;
  version: string;
  state: string;
  tone: Tone;
}

export interface RelatedFile {
  id: string;
  name: string;
  meta: string;
  status: string;
  kind: 'pdf' | 'image' | 'sheet';
  size: string;
}

export interface Sku {
  id: string;
  name: string;
  category: string;
  fiber: string;
  weight: string;
  size: string;
  color: string;
  usage: string;
  description: string;
  markets: string[];
  status: SkuStatus;
  updatedAt: string;
  illustration: IllustrationVariant;
  docs: SkuDoc[];
  relatedFiles: RelatedFile[];
  owner: string;
  labelVersion: string;
}

export interface WorkTask {
  id: string;
  title: string;
  skuId?: string;
  skuName: string;
  assignee: string;
  due: string;
  status: '待审批' | '进行中' | '待处理';
  tone: Tone;
  priority: '高' | '中';
  target: string;
  illustration?: IllustrationVariant;
}

export interface ComplianceAlert {
  id: string;
  market: string;
  marketCode: string;
  badge: string;
  badgeTone: Tone;
  meta: string;
  title: string;
  date: string;
  target: string;
}

export interface Requirement {
  id: string;
  title: string;
  status: '已满足' | '待确认' | '尚未满足';
  summary: string;
  evidence: string;
  action: string;
  lawIds: string[];
}

export interface Assessment {
  market: string;
  week: string;
  evaluatedAt: string;
  evaluatedBy: string;
  version: string;
  kbVersion: string;
  status: '待补资料' | '已完成' | '存在待补资料';
  counts: { met: number; pending: number; unmet: number };
  summary: string;
  requirements: Requirement[];
  citations: { title: string; citation: string; lawId: string }[];
}

export interface Draft {
  id: string;
  skuId: string;
  market: string;
  language: string;
  title: string;
  type: 'care' | 'declaration' | 'quantity';
  status: '草稿' | '待复核' | '已复核';
  version: number;
  body: string;
  updatedAt: string;
  updatedBy: string;
}

export interface RecordEvent {
  id: string;
  date: string;
  time: string;
  title: string;
  description: string;
  tone: Tone;
  icon: 'check' | 'draft' | 'upload' | 'edit' | 'flag';
}

export interface Regulation {
  id: string;
  title: string;
  originalTitle?: string;
  market: string;
  marketCode: string;
  category: string;
  status: '现行' | '已公布 · 尚未生效' | '提案' | '执法动态';
  docNo?: string;
  published: string;
  effective: string;
  source: string;
  summary: string;
  coreRequirements: string[];
  impact: string;
  actions: string[];
  originalText: string;
  zhText: string;
  tags: string[];
  relatedSkus?: string[];
  legalWeight: '强制' | '指南' | '提案';
}

export interface RegChange {
  id: string;
  lawId?: string;
  title: string;
  marketCode: string;
  market: string;
  date: string;
  relevance: '有关' | '可能有关' | '无关';
  summary: string;
  change: string;
  stage: string;
  affected: string;
  actionTitle: string;
  actions: string[];
  toConfirm: string;
  source: string;
}

export interface UpcomingDate {
  id: string;
  date: string;
  title: string;
  marketCode: string;
  market: string;
  stage: string;
  lawId?: string;
}

export interface MarketInfo {
  code: string;
  name: string;
  region: string;
  coords?: [number, number];
}

export interface MarketGroup {
  title: string;
  codes: string[];
  selectAll?: boolean;
}

export type ProductLineStatus = 'compliant' | 'pending' | 'restricted' | 'banned' | 'insufficient';

export interface ProductLine {
  id: string;
  name: string;
  group: string;
  issue?: string;
  hasTestReport: boolean;
  statuses: Record<string, ProductLineStatus>;
}

export interface RiskItem {
  id: string;
  title: string;
  region: string;
  badge: string;
  tone: Tone;
  deadline: string;
  description: string;
  owner: string;
  lawId?: string;
}

export interface ScheduledAction {
  changeId: string;
  owner: string;
  due: string;
  note: string;
}
