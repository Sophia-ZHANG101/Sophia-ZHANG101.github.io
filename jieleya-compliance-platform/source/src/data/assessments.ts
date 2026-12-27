import type { Assessment, Requirement } from '../types';

const sharedPending: Requirement[] = [
  {
    id: 'product-safety',
    title: '产品安全',
    status: '待确认',
    summary: '需确认条件性产品安全标准是否触发',
    evidence: 'SKU 资料 · 产品用途：日常洗浴、面部清洁；目标市场：澳大利亚',
    action: '确认产品是否适用额外产品安全标准，并补充对应的检测证据。',
    lawIds: ['au-product-safety'],
  },
  {
    id: 'fibre-content',
    title: '纤维成分',
    status: '待确认',
    summary: '需核对主体与包边线成分及标签的一致性',
    evidence: 'SKU 资料：100% 棉；BOM 包边线：95% 棉 / 5% 聚酯纤维（待确认）',
    action: '核对 BOM 与供应商声明，确认纤维含量在标签上的准确表述。',
    lawIds: ['au-trade-descriptions-act'],
  },
  {
    id: 'care-label-symbols',
    title: '护理标签 · 符号与位置',
    status: '待确认',
    summary: '需确认标准路径、护理符号、位置和可读性',
    evidence: '护理标签稿 v2 · 未显示完整的标准路径与符号说明',
    action: '按澳大利亚护理标签信息标准 2023 核对符号与标签版式。',
    lawIds: ['au-care-label-2023'],
  },
  {
    id: 'origin-marking',
    title: '原产地标识',
    status: '待确认',
    summary: '需确认 Made in China 标识及原产地表述',
    evidence: 'SKU 资料 · 拟出口法域：澳大利亚、马来西亚',
    action: '核对产品标签与贸易单据中的原产地表述是否一致。',
    lawIds: ['au-trade-descriptions-act'],
  },
  {
    id: 'pack-quantity',
    title: '预包装数量标识',
    status: '待确认',
    summary: '需确认净数量、规格单位及标注位置',
    evidence: '规格尺寸：70 × 140 cm；单条装，净数量 1 条',
    action: '确认最小销售单元，完善数量、单位和规格的标识方式。',
    lawIds: ['au-trade-descriptions-act'],
  },
  {
    id: 'importer-details',
    title: '进口商信息',
    status: '待确认',
    summary: '需确认澳大利亚进口商名称和地址',
    evidence: '当前 SKU 资料未录入澳大利亚进口商信息',
    action: '补充进口商信息后，更新标签与进口商声明草稿。',
    lawIds: ['au-trade-descriptions-act'],
  },
];

const auAssessment: Assessment = {
  market: 'AU',
  week: '12/21 - 12/27',
  evaluatedAt: '12月27日 16:42',
  evaluatedBy: 'SophiaZ',
  version: 'v1.0',
  kbVersion: '知识库 v0.1.0 · 2026-12-26',
  status: '待补资料',
  counts: { met: 1, pending: 6, unmet: 1 },
  summary: '护理标签稿 v2 未包含英文护理说明',
  requirements: [
    {
      id: 'advertising-claims',
      title: '广告与功能声称',
      status: '已满足',
      summary: '当前产品资料未识别到功能或环保声称',
      evidence: 'SKU 资料 · 用途：日常洗浴、面部清洁',
      action: '已有资料覆盖，保持关注；如新增宣称需重新评估。',
      lawIds: ['au-trade-descriptions-act'],
    },
    ...sharedPending,
    {
      id: 'english-care-instructions',
      title: '英文护理说明',
      status: '尚未满足',
      summary: '护理标签稿 v2 未包含英文护理说明',
      evidence: '护理标签稿 v2 · 文件状态：待审查',
      action: '更新护理标签草稿，补充英文护理说明并提交复核。',
      lawIds: ['au-care-label-2023'],
    },
  ],
  citations: [
    { title: 'Product safety standards and how to comply', citation: 'ACCC · 产品安全标准与合规指南', lawId: 'au-product-safety' },
    { title: 'Commerce (Trade Descriptions) Regulation 2016', citation: '澳大利亚 · 贸易描述与原产地标识', lawId: 'au-trade-descriptions-act' },
    { title: 'Consumer Goods (Care Labelling) Information Standard 2023', citation: '澳大利亚 · 护理标签信息标准', lawId: 'au-care-label-2023' },
  ],
};

const myAssessment: Assessment = {
  market: 'MY',
  week: '12/21 - 12/27',
  evaluatedAt: '12月27日 16:42',
  evaluatedBy: 'SophiaZ',
  version: 'v1.0',
  kbVersion: '知识库 v0.1.0 · 2026-12-26',
  status: '待补资料',
  counts: { met: 1, pending: 7, unmet: 0 },
  summary: '需核对不安全货物禁令或具体安全标准是否适用',
  requirements: [
    {
      id: 'advertising-claims-my',
      title: '广告与功能声称',
      status: '已满足',
      summary: '当前产品资料未识别到功能或环保声称',
      evidence: 'SKU 资料 · 用途：日常洗浴、面部清洁',
      action: '已有资料覆盖，保持关注；如新增宣称需重新评估。',
      lawIds: ['my-trade-descriptions-act'],
    },
    {
      id: 'product-safety-my',
      title: '产品安全',
      status: '待确认',
      summary: '需核对不安全货物禁令或具体安全标准是否适用',
      evidence: '产品用途、目标人群与检测报告尚未确认适用标准',
      action: '核对马来西亚消费品安全要求及具体安全标准是否适用。',
      lawIds: ['my-consumer-safety'],
    },
    {
      id: 'fibre-content-my',
      title: '纤维成分',
      status: '待确认',
      summary: '需核对主体与包边线成分及标签的一致性',
      evidence: 'SKU 资料：100% 棉；BOM 包边线：95% 棉 / 5% 聚酯纤维（待确认）',
      action: '核对 BOM 与供应商声明，确认马来语及英语标签的成分表述。',
      lawIds: ['my-trade-descriptions-act'],
    },
    {
      id: 'care-label-my',
      title: '护理标签',
      status: '待确认',
      summary: 'English 与 Bahasa Melayu 版本需保持一致',
      evidence: '马来西亚空间草稿箱：English 草稿待生成，Bahasa Melayu 草稿待复核',
      action: '分别核对两个语言版本的护理说明和术语，避免混稿。',
      lawIds: ['my-care-label-guidelines'],
    },
    {
      id: 'origin-marking-my',
      title: '原产地标识',
      status: '待确认',
      summary: '需确认 Made in China / Buatan China 的表述',
      evidence: 'SKU 资料 · 拟出口法域：马来西亚',
      action: '核对英语和马来语标签中的原产地表述。',
      lawIds: ['my-trade-descriptions-act'],
    },
    {
      id: 'pack-quantity-my',
      title: '预包装数量标识',
      status: '待确认',
      summary: '需核对 P.U.(A) 296/2023 的现行要求',
      evidence: '规格尺寸：70 × 140 cm；单条装，净数量 1 条',
      action: '对照现行预包装数量标识命令，确认数量、单位和标注位置。',
      lawIds: ['my-prepackage-296-2023'],
    },
    {
      id: 'importer-details-my',
      title: '进口商信息',
      status: '待确认',
      summary: '需确认马来西亚进口商或经销商信息',
      evidence: '当前 SKU 资料未录入马来西亚进口商信息',
      action: '补充当地进口商或经销商信息并更新声明草稿。',
      lawIds: ['my-trade-descriptions-act'],
    },
    {
      id: 'bahasa-translation',
      title: '马来语标签译文',
      status: '待确认',
      summary: 'Bahasa Melayu 草稿待创建或复核',
      evidence: '马来语草稿箱当前为空，需由英语底稿另行起草',
      action: '在 Bahasa Melayu 语言区创建独立草稿并核对术语、数字及护理说明。',
      lawIds: ['my-care-label-guidelines'],
    },
  ],
  citations: [
    { title: 'Trade Descriptions (Marking of Pre-packed Goods) Order 2023 — P.U.(A) 296/2023', citation: '马来西亚 · 预包装数量标识', lawId: 'my-prepackage-296-2023' },
    { title: 'Trade Descriptions Act 2011 (Act 730)', citation: '马来西亚 · 商品说明法', lawId: 'my-trade-descriptions-act' },
    { title: 'Guidelines on Labelling of Textile and Apparel Products', citation: '马来西亚 · 纺织品与服装标签指南', lawId: 'my-care-label-guidelines' },
    { title: 'Consumer Protection Act 1999 (Act 599)', citation: '马来西亚 · 消费品安全要求', lawId: 'my-consumer-safety' },
  ],
};

const templates: Record<string, Assessment> = { AU: auAssessment, MY: myAssessment };

export const getAssessment = (market: string) => templates[market] ?? auAssessment;

export const getRequirementsByStatus = (assessment: Assessment, status: Requirement['status']) =>
  assessment.requirements.filter((r) => r.status === status);

export const assessmentKey = (skuId: string, market: string) => `${skuId}:${market}`;

export const AU_LANGUAGES = [{ code: 'en', label: 'English', detail: 'English (Australia)', native: 'English' }];
export const MY_LANGUAGES = [
  { code: 'en', label: 'English', detail: 'English · 马来西亚', native: 'English' },
  { code: 'ms', label: 'Bahasa Melayu', detail: 'Bahasa Melayu · 马来西亚', native: 'Bahasa Melayu' },
];
export const getLanguages = (market: string) => (market === 'MY' ? MY_LANGUAGES : AU_LANGUAGES);
