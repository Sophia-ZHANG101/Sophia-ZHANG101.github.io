import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  BadgeCheck,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  CircleX,
  ClipboardList,
  Download,
  FileCheck2,
  FileImage,
  FileSpreadsheet,
  FileText,
  Globe2,
  Info,
  Languages,
  MapPin,
  Pencil,
  Plus,
  RefreshCw,
  Save,
  Send,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import {
  assessmentKey,
  getAssessment,
  getLanguages,
  getRequirementsByStatus,
} from '../data/assessments';
import { marketName } from '../data/markets';
import { regulationById } from '../data/regulations';
import { englishProductName } from '../data/drafts';
import { getSku, SEED_SKUS } from '../data/skus';
import { useAppStore } from '../store/AppStore';
import { ProductIllustration } from '../components/ProductIllustration';
import {
  Badge,
  Drawer,
  Field,
  Modal,
  ProgressBar,
  SectionLabel,
  cx,
} from '../components/Ui';
import { formatDateCN } from '../utils';
import type { Assessment, Draft, RecordEvent, RelatedFile, Requirement, Sku, SkuDoc, Tone } from '../types';

type TabKey = 'status' | 'assessment' | 'drafting' | 'records';

const TABS: { key: TabKey; label: string }[] = [
  { key: 'status', label: '合规状态' },
  { key: 'assessment', label: '合规评估' },
  { key: 'drafting', label: '文件起草' },
  { key: 'records', label: '记录' },
];

const MARKET_LABEL: Record<string, string> = { AU: '澳大利亚', MY: '马来西亚' };
const statusTone: Record<Sku['status'], 'red' | 'amber' | 'gray'> = {
  存在待补资料: 'red',
  待补资料: 'amber',
  尚未评估: 'gray',
};

const requirementTone: Record<Requirement['status'], Tone> = {
  已满足: 'green',
  待确认: 'amber',
  尚未满足: 'red',
};

function marketSlug(market: string) {
  return market.toLowerCase();
}

function RequirementIcon({ status }: { status: Requirement['status'] }) {
  if (status === '已满足') return <CheckCircle2 size={17} />;
  if (status === '尚未满足') return <CircleX size={17} />;
  return <CircleAlert size={17} />;
}

export default function WorkbenchDetailPage() {
  const { skuId } = useParams();
  const { skus } = useAppStore();
  const sku = skus.find((item) => item.id === skuId) ?? (skuId ? undefined : skus[0]);
  if (!sku) {
    return (
      <div className="page">
        <div className="empty-state">
          <div className="empty-state-icon"><FileText size={24} /></div>
          <h2>没有找到这份 SKU 档案</h2>
          <p>请返回工作台，选择现有产品或新建一个 SKU。</p>
          <Link className="btn btn--primary" to="/workbench">返回工作台</Link>
        </div>
      </div>
    );
  }
  return <WorkbenchDetail sku={sku} />;
}

function WorkbenchDetail({ sku }: { sku: Sku }) {
  const { drafts, evaluationTimes, evaluate, addRelatedFile, updateSku, toast } = useAppStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const [editOpen, setEditOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [previewFile, setPreviewFile] = useState<PreviewTarget | null>(null);
  const [draftEdits, setDraftEdits] = useState<Record<string, DraftEdit>>({});

  const rawSpace = (searchParams.get('space') ?? '').toUpperCase();
  const rawTab = searchParams.get('tab') ?? '';
  const wantsSku = !rawSpace || rawTab === 'sku';
  const mode = !wantsSku && sku.markets.includes(rawSpace) ? rawSpace : 'sku';
  const fallbackMarket = sku.markets[0] ?? 'AU';
  const market = mode === 'sku' ? fallbackMarket : mode;
  const tab: TabKey = mode === 'sku' ? 'status' : TABS.some((item) => item.key === rawTab) ? (rawTab as TabKey) : 'status';
  const languages = getLanguages(market);
  const rawLang = searchParams.get('lang') ?? '';
  const language = languages.some((item) => item.code === rawLang) ? rawLang : languages[0]?.code ?? 'en';
  const draftParam = searchParams.get('draft');
  const baseAssessment = getAssessment(market);
  const evalTime = evaluationTimes[assessmentKey(sku.id, market)];
  const assessment: Assessment = evalTime ? { ...baseAssessment, evaluatedAt: evalTime } : baseAssessment;
  const evaluated = sku.status !== '尚未评估' || Boolean(evalTime);

  const updateSearch = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(patch).forEach(([key, value]) => {
      if (value === null || value === '') next.delete(key);
      else next.set(key, value);
    });
    setSearchParams(next);
  };

  const openSku = () => setSearchParams(new URLSearchParams());
  const openSpace = (targetMarket: string, targetTab: TabKey = 'status') => {
    setSearchParams(new URLSearchParams({ space: marketSlug(targetMarket), tab: targetTab }));
  };
  const openTab = (nextTab: TabKey) => {
    const next = new URLSearchParams(searchParams);
    next.set('space', market.toLowerCase());
    next.set('tab', nextTab);
    if (nextTab !== 'drafting') {
      next.delete('lang');
      next.delete('draft');
    }
    setSearchParams(next);
  };
  const changeLanguage = (nextLanguage: string) => {
    updateSearch({ lang: nextLanguage, draft: null });
  };
  const selectDraft = (id: string | null) => updateSearch({ draft: id });
  const onUpload = (file: File) => {
    const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
    const kind: RelatedFile['kind'] = ['png', 'jpg', 'jpeg', 'webp'].includes(ext) ? 'image' : ['xlsx', 'xls', 'csv'].includes(ext) ? 'sheet' : 'pdf';
    const sizeKb = Math.max(1, Math.round(file.size / 1024));
    const newFile: RelatedFile = {
      id: `upload-${Date.now()}`,
      name: file.name,
      meta: '刚刚上传 · 待补充说明',
      status: '待审查',
      kind,
      size: sizeKb > 1024 ? `${(sizeKb / 1024).toFixed(1)} MB` : `${sizeKb} KB`,
    };
    addRelatedFile(sku.id, newFile);
    toast(`已添加「${file.name}」，文件状态为待审查`, 'success');
  };

  return (
    <div className="page detail-page">
      <Link to="/workbench" className="back-link">
        <ChevronLeft size={15} /> 工作台
      </Link>

      <header className="sku-hero">
        <ProductIllustration variant={sku.illustration} className="detail-art" />
        <div className="sku-hero-copy">
          <div className="eyebrow">SKU 合规档案</div>
          <h1>{sku.name}</h1>
          <p>{sku.id} · {sku.category} · {sku.fiber}</p>
        </div>
        <div className="sku-hero-actions">
          <Badge tone={statusTone[sku.status]} dot>{sku.status}</Badge>
          <button type="button" className="icon-button" aria-label="编辑 SKU 资料" title="编辑 SKU 资料" onClick={() => setEditOpen(true)}>
            <Pencil size={16} />
          </button>
        </div>
      </header>

      <div className="pipeline-steps" aria-label="合规工作流程">
        <button type="button" className={cx('pipeline-step', mode === 'sku' && 'is-active')} onClick={openSku}>
          <span className="pipeline-number">1</span>
          <span><strong>整理 SKU 资料</strong><small>规格 · BOM</small></span>
        </button>
        <span className="pipeline-sep">›</span>
        <button type="button" className={cx('pipeline-step', mode !== 'sku' && tab === 'assessment' && 'is-active')} onClick={() => openSpace(market, 'assessment')}>
          <span className="pipeline-number">2</span>
          <span><strong>按法域评估</strong><small>每周一次</small></span>
        </button>
        <span className="pipeline-sep">›</span>
        <button type="button" className={cx('pipeline-step', mode !== 'sku' && tab === 'drafting' && 'is-active')} onClick={() => openSpace(market, 'drafting')}>
          <span className="pipeline-number">3</span>
          <span><strong>按语言起草</strong><small>合规文件 · 标签</small></span>
        </button>
      </div>

      <div className="space-switcher" role="tablist" aria-label="法域空间">
        <button type="button" role="tab" aria-selected={mode === 'sku'} className={cx('space-card', mode === 'sku' && 'is-active')} onClick={openSku}>
          <span className="space-card-icon"><ClipboardList size={18} /></span>
          <span className="space-card-copy"><strong>SKU 资料</strong><small>规格 · BOM · 相关文件</small></span>
          {mode === 'sku' && <span className="space-card-check">✓</span>}
        </button>
        {sku.markets.map((code) => {
          const info = getAssessment(code);
          const isActive = mode === code;
          return (
            <button
              key={code}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={cx('space-card', isActive && 'is-active')}
              onClick={() => openSpace(code, 'status')}
            >
              <span className={cx('space-code', `space-code--${code.toLowerCase()}`)}>{code}</span>
              <span className="space-card-copy">
                <strong>{MARKET_LABEL[code] ?? marketName(code)}法域空间</strong>
                <small><span className="status-dot status-dot--amber" />待补资料 · {code === 'AU' ? 'English' : 'English / Bahasa Melayu'}</small>
              </span>
              {isActive && <span className="space-card-check">✓</span>}
            </button>
          );
        })}
      </div>

      {mode === 'sku' ? (
        <SkuPanel
          sku={sku}
          onEdit={() => setEditOpen(true)}
          onPreview={setPreviewFile}
          onUpload={onUpload}
        />
      ) : (
        <>
          <section className="space-heading">
            <div className="space-heading-top">
              <span className={cx('space-code', `space-code--${mode.toLowerCase()}`)}>{mode}</span>
              <h2>{MARKET_LABEL[mode] ?? marketName(mode)}法域空间</h2>
              <span className="space-scope"><MapPin size={13} /> 只处理 {MARKET_LABEL[mode] ?? marketName(mode)}</span>
            </div>
            <p>
              在这一空间内完成{MARKET_LABEL[mode] ?? marketName(mode)}的周度评估、状态查看和合规文件起草。文件语言固定为
              {mode === 'AU' ? ' English · 澳大利亚' : ' English · 马来西亚、Bahasa Melayu · 马来西亚'}；语言之间不会混稿。
            </p>
          </section>

          <div className="tab-bar" role="tablist" aria-label="法域空间内容">
            {TABS.map((item) => (
              <button
                key={item.key}
                type="button"
                role="tab"
                aria-selected={tab === item.key}
                className={cx('tab-pill', tab === item.key && 'is-active')}
                onClick={() => openTab(item.key)}
              >
                {item.label}
              </button>
            ))}
          </div>

          {!evaluated ? (
            <UnevaluatedSpace
              sku={sku}
              market={mode}
              tab={tab}
              onEvaluate={() => evaluate(sku.id, mode)}
              onTab={openTab}
            />
          ) : (
            <>
              {tab === 'status' && (
                <StatusTab
                  sku={sku}
                  market={mode}
                  assessment={assessment}
                  onTab={openTab}
                />
              )}
              {tab === 'assessment' && (
                <AssessmentTab
                  sku={sku}
                  market={mode}
                  assessment={assessment}
                  onTab={openTab}
                  onExport={() => setReportOpen(true)}
                  onEvaluate={() => evaluate(sku.id, mode)}
                />
              )}
              {tab === 'drafting' && (
                <DraftingTab
                  sku={sku}
                  market={mode}
                  assessment={assessment}
                  language={language}
                  languageParam={rawLang}
                  draftParam={draftParam}
                  onLanguageChange={changeLanguage}
                  onDraftChange={selectDraft}
                  edits={draftEdits}
                  setEdits={setDraftEdits}
                />
              )}
              {tab === 'records' && <RecordsTab sku={sku} market={mode} assessment={assessment} />}
            </>
          )}
        </>
      )}

      {editOpen && (
        <EditSkuModal
          sku={sku}
          onClose={() => setEditOpen(false)}
          onSave={(patch, markets) => {
            updateSku(sku.id, { ...patch, markets });
            setEditOpen(false);
            toast('SKU 资料已更新，请重新评估本周状态', 'success');
            if (mode !== 'sku' && !markets.includes(mode)) defaultToSku();
          }}
        />
      )}

      {reportOpen && (
        <ReportModal
          sku={sku}
          market={market}
          assessment={assessment}
          onClose={() => setReportOpen(false)}
          toast={toast}
        />
      )}

      {previewFile && (
        <FilePreviewModal
          target={previewFile}
          careLabelText={latestCareLabelText(drafts, sku.id, market, language)}
          onClose={() => setPreviewFile(null)}
        />
      )}
    </div>
  );

  function defaultToSku() {
    navigate(`/workbench/${sku.id}`);
  }
}

function UnevaluatedSpace({
  sku,
  market,
  tab,
  onEvaluate,
  onTab,
}: {
  sku: Sku;
  market: string;
  tab: TabKey;
  onEvaluate: () => void;
  onTab: (tab: TabKey) => void;
}) {
  const [running, setRunning] = useState(false);
  const timer = useRef<number | null>(null);
  useEffect(() => () => { if (timer.current) window.clearTimeout(timer.current); }, []);
  const marketText = MARKET_LABEL[market] ?? marketName(market);
  const draft = tab === 'drafting';
  const records = tab === 'records';
  const title = draft ? '先有评估，再按语言起草' : records ? '还没有合规记录' : '本周尚未评估';
  const description = draft
    ? `当前 SKU 还没有完成本周评估。完成${marketText}评估后，系统才能按${market === 'AU' ? ' English · 澳大利亚' : ' English / Bahasa Melayu · 马来西亚'}的独立语言区生成本地草稿。`
    : records
      ? `开始本周${marketText}评估后，评估、草稿与文件变更都会在这里留痕。`
      : `开始评估后，系统会按${marketText}法规逐项检查当前 SKU 资料，并生成评估报告草稿。评估前不会预设任何合规结论。`;
  const start = () => {
    if (running) return;
    setRunning(true);
    timer.current = window.setTimeout(() => {
      onEvaluate();
      setRunning(false);
    }, 800);
  };
  return (
    <section className="panel unevaluated-panel">
      <div className="unevaluated-icon"><ShieldCheck size={24} /></div>
      <div className="eyebrow">WEEKLY ASSESSMENT · {sku.id}</div>
      <h2>{title}</h2>
      <p>{description}</p>
      <div className="unevaluated-actions">
        {draft || records ? (
          <button type="button" className="btn btn--primary" onClick={() => onTab('assessment')}>
            前往评估 <ChevronRight size={15} />
          </button>
        ) : (
          <button type="button" className="btn btn--primary" onClick={start} disabled={running}>
            <RefreshCw size={15} className={running ? 'spin' : ''} /> {running ? '正在评估…' : '开始本周评估'}
          </button>
        )}
        <span>评估范围：{marketText} · 仅使用当前 SKU 资料</span>
      </div>
    </section>
  );
}

interface PreviewTarget {
  name: string;
  meta: string;
  kind: 'pdf' | 'image' | 'sheet';
  label?: string;
}

interface DraftEdit {
  title: string;
  body: string;
  dirty: boolean;
}

function latestCareLabelText(drafts: Draft[], skuId: string, market: string, language: string) {
  return drafts
    .filter((draft) => draft.skuId === skuId && draft.market === market && draft.language === language && draft.type === 'care')
    .sort((a, b) => b.version - a.version)[0]?.body;
}

function SkuPanel({
  sku,
  onEdit,
  onPreview,
  onUpload,
}: {
  sku: Sku;
  onEdit: () => void;
  onPreview: (target: PreviewTarget) => void;
  onUpload: (file: File) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const careFile = sku.relatedFiles.find((file) => /care-label/i.test(file.name));
  return (
    <div className="sku-panel">
      <section className="panel">
        <div className="panel-head">
          <div>
            <h2>SKU 资料</h2>
            <p>先把这一款产品的事实整理清楚：产品资料、规格与 BOM 是所有法域评估的共同底稿。资料更新后，对应法域的本周评估会提示重做。</p>
          </div>
          <button type="button" className="btn btn--soft" onClick={onEdit}>
            <Pencil size={14} /> 编辑 SKU 资料
          </button>
        </div>

        <div className="facts-grid">
          <div className="fact"><span>产品分类</span><strong>{sku.category}</strong></div>
          <div className="fact"><span>纤维成分</span><strong>{sku.fiber}</strong></div>
          <div className="fact"><span>克重</span><strong>{sku.weight}</strong></div>
          <div className="fact"><span>规格尺寸</span><strong>{sku.size}</strong></div>
          <div className="fact"><span>颜色</span><strong>{sku.color}</strong></div>
          <div className="fact"><span>用途</span><strong>{sku.usage}</strong></div>
          <div className="fact"><span>拟出口法域</span><strong>{sku.markets.map(marketName).join('、')}</strong></div>
          <div className="fact fact--wide"><span>产品说明</span><strong>{sku.description}</strong></div>
        </div>

        <div className="doc-grid">
          {sku.docs.map((doc) => (
            <button
              type="button"
              className="doc-card"
              key={doc.fileName}
              onClick={() => onPreview({ name: doc.fileName, meta: `${doc.label} · v${doc.version} · ${doc.state}`, kind: 'pdf', label: doc.label })}
            >
              <span className="doc-icon"><FileText size={19} /></span>
              <span className="doc-copy"><small>{doc.label}</small><strong>{doc.fileName}</strong><span>v{doc.version} · {doc.state}</span></span>
              <ChevronRight size={15} className="row-chevron" />
            </button>
          ))}
        </div>
      </section>

      <div className="inline-notice">
        <Info size={15} />
        <div>下方「相关文件」保存该 SKU 的全部资料；法域评估和文件起草只读取当前版本的事实，不会把另一个法域或另一种语言的草稿混入。</div>
      </div>

      <div className="sku-files-layout">
        <section className="panel files-panel">
          <div className="panel-head panel-head--tight">
            <div>
              <h2>相关文件</h2>
              <p>{sku.relatedFiles.length} 份文件 · 仅本地演示</p>
            </div>
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => inputRef.current?.click()}>
              <Plus size={14} /> 上传文件
            </button>
            <input
              ref={inputRef}
              className="visually-hidden"
              type="file"
              accept=".pdf,.png,.jpg,.jpeg,.webp,.xlsx,.xls,.csv"
              onChange={(event) => {
                const file = event.target.files?.[0];
                event.target.value = '';
                if (file) onUpload(file);
              }}
            />
          </div>
          <div className="file-list">
            {sku.relatedFiles.map((file) => (
              <button
                type="button"
                className="file-row"
                key={file.id}
                onClick={() => onPreview({ name: file.name, meta: `${file.meta} · ${file.status}`, kind: file.kind })}
              >
                <span className={cx('file-type-icon', `file-type-icon--${file.kind}`)}>
                  {file.kind === 'image' ? <FileImage size={17} /> : file.kind === 'sheet' ? <FileSpreadsheet size={17} /> : <FileText size={17} />}
                </span>
                <span className="file-copy">
                  <strong>{file.name}</strong>
                  <small>{file.meta} · {file.size}</small>
                </span>
                <Badge tone={file.status === '已上传' ? 'green' : 'amber'}>{file.status}</Badge>
              </button>
            ))}
          </div>
        </section>

        <section className="panel label-panel">
          <div className="panel-head panel-head--tight">
            <div>
              <h2>标签稿 · {sku.labelVersion}</h2>
              <p>{careFile?.name ?? `${sku.id}-Care-Label-${sku.labelVersion}.png`}</p>
            </div>
            <Badge tone="amber">待审查</Badge>
          </div>
          <div className="label-preview-wrap">
            <LabelPreviewCard sku={sku} variant="preview" />
          </div>
          <button
            type="button"
            className="btn btn--soft label-preview-button"
            onClick={() => onPreview({ name: careFile?.name ?? `${sku.id}-Care-Label-${sku.labelVersion}.png`, meta: '标签稿 · 图像预览', kind: 'image' })}
          >
            <FileImage size={14} /> 打开标签稿预览
          </button>
        </section>
      </div>

      <div className="sku-footnote">
        <span>资料版本：v{sku.docs[0]?.version ?? '1.0'} · 最近更新于 {formatDateCN(sku.updatedAt)}</span>
        <span>演示数据不会自动同步到公司的正式系统。</span>
      </div>
    </div>
  );
}

function LabelPreviewCard({ sku, variant = 'preview' }: { sku: Sku; variant?: 'preview' | 'large' }) {
  return (
    <div className={cx('label-mock-card', variant === 'large' && 'label-mock-card--large')}>
      <div className="label-mock-brand">JIELIYA</div>
      <div className="label-mock-title">CARE LABEL · AUSTRALIA</div>
      <div className="label-mock-rule" />
      <div className="label-mock-line"><span>Product</span><b>{englishProductName(sku)}</b></div>
      <div className="label-mock-line"><span>Fibre</span><b>{sku.fiber.replace('100% 棉', '100% cotton')}</b></div>
      <div className="label-mock-line"><span>Size</span><b>{sku.size} · {sku.weight}</b></div>
      <div className="label-mock-line"><span>Origin</span><b>Made in China</b></div>
      <div className="label-mock-rule" />
      <div className="label-mock-care">CARE INSTRUCTIONS</div>
      <div className="label-mock-placeholder">[TO BE CONFIRMED]</div>
      <div className="label-mock-small">English care instructions under the Australian Care Labelling Information Standard 2023</div>
      <div className="label-mock-foot">Local demonstration draft</div>
    </div>
  );
}

function StatusTab({
  sku,
  market,
  assessment,
  onTab,
}: {
  sku: Sku;
  market: string;
  assessment: Assessment;
  onTab: (tab: TabKey) => void;
}) {
  const { evaluationTimes } = useAppStore();
  const currentTime = evaluationTimes[assessmentKey(sku.id, market)] ?? assessment.evaluatedAt;
  const openItems = assessment.requirements.filter((item) => item.status !== '已满足');
  const marketText = MARKET_LABEL[market] ?? marketName(market);
  const languages = getLanguages(market);
  return (
    <>
      <div className="status-layout">
        <div className="status-main">
          <section className="panel weekly-card">
            <div className="weekly-top">
              <div>
                <div className="weekly-check"><span className="status-dot status-dot--green" /> 每周例行合规评估 <Badge tone="green" dot>本周已评估</Badge></div>
                <h2>本周评估已完成</h2>
              </div>
              <button type="button" className="btn btn--primary btn--sm" onClick={() => onTab('assessment')}>
                <ShieldCheck size={15} /> 查看或重新评估
              </button>
            </div>
            <p>本周窗口：{assessment.week}。评估每周做一次，产品资料或证据变化时本周评估会失效并提示重做。</p>
            <div className="weekly-meta">
              <span>上次评估：{currentTime} · {assessment.evaluatedBy}</span>
              <span>评估版本 {assessment.version} · {assessment.kbVersion}</span>
            </div>
          </section>

          <section className="panel status-summary">
            <div className="summary-head">
              <div>
                <div className="eyebrow">合规状态</div>
                <h2>待补资料</h2>
              </div>
              <Badge tone="amber" dot>待补资料</Badge>
            </div>
            <p className="summary-reason">{assessment.summary}</p>
            <div className="count-row">
              <div><strong>{assessment.counts.met}</strong><span>已满足</span></div>
              <div><strong>{assessment.counts.pending}</strong><span>待确认</span></div>
              <div><strong>{assessment.counts.unmet}</strong><span>尚未满足</span></div>
            </div>
            <ProgressBar {...assessment.counts} />
            <div className="summary-foot">
              <span>评估范围：{marketText} · 仅使用当前 SKU 资料</span>
              <button type="button" className="link-button" onClick={() => onTab('assessment')}>查看逐项依据 <ChevronRight size={14} /></button>
            </div>
          </section>
        </div>

        <aside className="status-side">
          <section className="panel side-card">
            <div className="eyebrow">接下来</div>
            <button type="button" className="next-action" onClick={() => onTab('assessment')}>
              <span className="next-icon"><ShieldCheck size={16} /></span>
              <span><strong>合规评估</strong><small>按{marketText}法规逐项检查证据</small></span>
              <ChevronRight size={15} />
            </button>
            <button type="button" className="next-action" onClick={() => onTab('drafting')}>
              <span className="next-icon"><Pencil size={16} /></span>
              <span><strong>文件起草</strong><small>评估之后，按语言起草合规文件与标签</small></span>
              <ChevronRight size={15} />
            </button>
          </section>

          <section className="panel side-card">
            <div className="eyebrow">{marketText}合规文件语言</div>
            <div className="language-list">
              {languages.map((language) => (
                <div className="language-row" key={language.code}>
                  <Globe2 size={15} /> {language.detail}
                </div>
              ))}
            </div>
            <p className="side-note">草稿会记下所属法域和语言。不同语言的草稿分开归档，生成和编辑时只读取当前语言区。</p>
          </section>

          <section className="panel side-card citations-card">
            <div className="eyebrow">本周评估引用</div>
            {assessment.citations.map((citation) => (
              <Link className="citation-row" key={citation.lawId} to={`/regulations/${citation.lawId}`}>
                <BookOpen size={14} />
                <span>{citation.title}</span>
                <ChevronRight size={13} />
              </Link>
            ))}
          </section>
        </aside>
      </div>

      <section className="panel treatment-panel">
        <div className="panel-head panel-head--tight">
          <div>
            <h2>需要处理的事项</h2>
            <p>{openItems.length} 项 · {assessment.counts.unmet > 0 ? `其中 ${assessment.counts.unmet} 项为尚未满足，其他为待确认` : '均为待确认'}</p>
          </div>
          <button type="button" className="link-button" onClick={() => onTab('assessment')}>查看全部 <ChevronRight size={14} /></button>
        </div>
        <div className="treatment-grid">
          {openItems.map((item) => (
            <button type="button" className="treatment-row" key={item.id} onClick={() => onTab('assessment')}>
              <span className={cx('treatment-dot', `tone-${requirementTone[item.status]}`)}><RequirementIcon status={item.status} /></span>
              <span className="treatment-copy"><strong>{item.title}</strong><small>{item.summary}</small></span>
              <Badge tone={requirementTone[item.status]}>{item.status}</Badge>
            </button>
          ))}
        </div>
      </section>
    </>
  );
}

function AssessmentTab({
  sku,
  market,
  assessment,
  onTab,
  onExport,
  onEvaluate,
}: {
  sku: Sku;
  market: string;
  assessment: Assessment;
  onTab: (tab: TabKey) => void;
  onExport: () => void;
  onEvaluate: () => void;
}) {
  const { toast } = useAppStore();
  const [running, setRunning] = useState(false);
  const timer = useRef<number | null>(null);
  useEffect(() => () => { if (timer.current) window.clearTimeout(timer.current); }, []);
  const marketText = MARKET_LABEL[market] ?? marketName(market);
  const groups: { status: Requirement['status']; hint: string; tone: Tone }[] = [
    { status: '已满足', hint: '已有资料覆盖，保持关注', tone: 'green' },
    { status: '待确认', hint: '需要补充信息或由人判断', tone: 'amber' },
    { status: '尚未满足', hint: '需要处理后再评估', tone: 'red' },
  ];
  const rerun = () => {
    if (running) return;
    setRunning(true);
    timer.current = window.setTimeout(() => {
      onEvaluate();
      setRunning(false);
      toast('本周评估已完成 · 评估版本仍为 v1.0', 'success');
    }, 900);
  };

  return (
    <div>
      <div className="assessment-bar">
        <div className="assessment-week">
          <span>本周评估</span>
          <strong>{assessment.week}</strong>
          <Badge tone="green" dot>本周已评估</Badge>
        </div>
        <div className="assessment-actions">
          <button type="button" className="btn btn--ghost" onClick={onExport}><Download size={15} /> 导出报告草稿</button>
          <button type="button" className="btn btn--primary" onClick={rerun} disabled={running}>
            <RefreshCw size={15} className={running ? 'spin' : ''} /> {running ? '正在重新评估…' : '重新执行本周评估'}
          </button>
        </div>
      </div>

      <section className="panel assessment-summary-card">
        <div className="assessment-summary-top">
          <div className="assessment-country">
            <span className={cx('country-square', `space-code--${market.toLowerCase()}`)}>{market}</span>
            <div><h2>{marketText}</h2><Badge tone="amber" dot>待补资料</Badge></div>
          </div>
          <p>{assessment.summary}</p>
        </div>
        <div className="count-row">
          <div><strong>{assessment.counts.met}</strong><span>已满足</span></div>
          <div><strong>{assessment.counts.pending}</strong><span>待确认</span></div>
          <div><strong>{assessment.counts.unmet}</strong><span>尚未满足</span></div>
        </div>
        <ProgressBar {...assessment.counts} />
        <div className="assessment-meta">
          <span>上次评估：{assessment.evaluatedAt} · {assessment.evaluatedBy}</span>
          <span>{assessment.kbVersion} · 评估版本 {assessment.version} · 仅使用本 SKU 资料</span>
        </div>
      </section>

      {groups.map((group) => {
        const items = getRequirementsByStatus(assessment, group.status);
        return (
          <section className="requirement-group" key={group.status}>
            <div className="requirement-group-head">
              <div className="requirement-group-label">
                <span className={cx('status-dot', `status-dot--${group.tone}`)} />
                <strong>{group.status}的要求</strong>
                <span className="group-count">{items.length}</span>
              </div>
              <span className="requirement-group-hint">{group.hint}</span>
            </div>
            <div className="requirement-list">
              {items.map((item) => (
                <details className="requirement-card" key={item.id} open={group.status === '尚未满足'}>
                  <summary>
                    <span className={cx('requirement-icon', `tone-${requirementTone[item.status]}`)}><RequirementIcon status={item.status} /></span>
                    <span className="requirement-heading">
                      <strong>{item.title}</strong>
                      <small>{item.summary}</small>
                    </span>
                    <span className="requirement-market">{marketText}</span>
                    <ChevronDown size={16} className="requirement-chevron" />
                  </summary>
                  <div className="requirement-body">
                    <div className="evidence-grid">
                      <div>
                        <span className="eyebrow">依据与证据</span>
                        <p>{item.evidence}</p>
                      </div>
                      <div>
                        <span className="eyebrow">建议行动</span>
                        <p>{item.action}</p>
                      </div>
                    </div>
                    <div className="requirement-laws">
                      {item.lawIds.map((lawId) => {
                        const law = regulationById(lawId);
                        if (!law) return null;
                        return (
                          <Link key={lawId} to={`/regulations/${lawId}`} className="law-chip">
                            <BookOpen size={13} /> {law.title}
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                </details>
              ))}
            </div>
          </section>
        );
      })}

      <div className="assessment-footer-note">
        <Info size={15} />
        <span>评估结果为演示辅助结论，需由合规负责人结合最新原文和业务事实确认。点击任一项可查看证据与建议行动。</span>
        <button type="button" className="link-button" onClick={() => onTab('records')}>查看评估记录 <ChevronRight size={14} /></button>
      </div>
    </div>
  );
}

function DraftingTab({
  sku,
  market,
  assessment,
  language,
  languageParam,
  draftParam,
  onLanguageChange,
  onDraftChange,
  edits,
  setEdits,
}: {
  sku: Sku;
  market: string;
  assessment: Assessment;
  language: string;
  languageParam: string;
  draftParam: string | null;
  onLanguageChange: (language: string) => void;
  onDraftChange: (id: string | null) => void;
  edits: Record<string, DraftEdit>;
  setEdits: React.Dispatch<React.SetStateAction<Record<string, DraftEdit>>>;
}) {
  const { drafts, createDraft, saveDraft, submitDraft, toast } = useAppStore();
  const [languageOpen, setLanguageOpen] = useState(false);
  const languages = getLanguages(market);
  const activeLanguage = languages.find((item) => item.code === language) ?? languages[0];
  const marketText = MARKET_LABEL[market] ?? marketName(market);
  const draftsForLanguage = useMemo(
    () =>
      drafts
        .filter((draft) => draft.skuId === sku.id && draft.market === market && draft.language === language)
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
    [drafts, language, market, sku.id],
  );
  const selectedDraft = draftsForLanguage.find((draft) => draft.id === draftParam) ?? draftsForLanguage[0];
  const editState = selectedDraft
    ? edits[selectedDraft.id] ?? { title: selectedDraft.title, body: selectedDraft.body, dirty: false }
    : null;

  const newDraft = (type: Draft['type']) => {
    const created = createDraft(sku.id, market, language, type);
    setLanguageOpen(false);
    onDraftChange(created.id);
    toast(`已生成「${created.title}」v${created.version.toFixed(1)}`, 'success');
  };

  const saveCurrent = () => {
    if (!selectedDraft || !editState) return;
    saveDraft(selectedDraft.id, { title: editState.title.trim() || '未命名草稿', body: editState.body });
    setEdits((current) => {
      const next = { ...current };
      delete next[selectedDraft.id];
      return next;
    });
    toast(`已保存为新版本 v${(selectedDraft.version + 0.1).toFixed(1)}，旧版本已保留`, 'success');
  };

  const submitCurrent = () => {
    if (!selectedDraft || !editState) return;
    if (editState.dirty) {
      saveDraft(selectedDraft.id, { title: editState.title.trim() || '未命名草稿', body: editState.body });
      setEdits((current) => {
        const next = { ...current };
        delete next[selectedDraft.id];
        return next;
      });
    }
    submitDraft(selectedDraft.id);
    toast('已提交合规复核', 'success');
  };

  return (
    <div className="drafting-wrap">
      <div className="drafting-heading">
        <div>
          <h2>合规文件起草</h2>
          <p>先有评估，再按语言起草。这里只显示 {marketText} · {activeLanguage?.detail ?? ''} 的底稿，其他法域和语言的草稿不会出现。</p>
        </div>
        <div className="language-switch">
          {languages.length > 1 ? (
            <div className="language-switch-wrap">
              <button type="button" className="language-pill" onClick={() => setLanguageOpen((value) => !value)} aria-expanded={languageOpen}>
                <Globe2 size={15} /> {activeLanguage?.detail} <ChevronDown size={14} />
              </button>
              {languageOpen && (
                <div className="language-menu">
                  {languages.map((item) => (
                    <button
                      type="button"
                      key={item.code}
                      className={cx(item.code === language && 'is-active')}
                      onClick={() => {
                        setLanguageOpen(false);
                        onLanguageChange(item.code);
                      }}
                    >
                      {item.detail}
                      {item.code === language && <span>✓</span>}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <span className="language-pill"><Globe2 size={15} /> {activeLanguage?.detail}</span>
          )}
        </div>
      </div>

      <div className="locked-notice">
        <Languages size={15} />
        <span>语言与法域已锁定：{marketText} · {activeLanguage?.detail ?? ''}。切换语言只会切到该语言的独立草稿箱。</span>
      </div>

      <div className="drafting-grid">
        <aside className="panel draft-box">
          <div className="draft-box-head">
            <div className="eyebrow">草稿箱</div>
            <span>{draftsForLanguage.length} 份 · 本地保存</span>
          </div>
          <div className="draft-list">
            {draftsForLanguage.length === 0 ? (
              <div className="draft-empty">
                <FileText size={22} />
                <p>这个语言区还没有草稿。</p>
                <small>用下面的按钮从当前 SKU 资料和本周评估开始起草。</small>
              </div>
            ) : (
              draftsForLanguage.map((draft) => (
                <button
                  type="button"
                  key={draft.id}
                  className={cx('draft-item', draft.id === selectedDraft?.id && 'is-active')}
                  onClick={() => onDraftChange(draft.id)}
                >
                  <span className="draft-item-icon">
                    {draft.type === 'care' ? <Pencil size={15} /> : draft.type === 'declaration' ? <FileCheck2 size={15} /> : <ClipboardList size={15} />}
                  </span>
                  <span className="draft-item-copy">
                    <strong>{draft.title}</strong>
                    <small>{activeLanguage?.label} · {marketText} · v{draft.version.toFixed(1)}</small>
                  </span>
                  <span className={cx('draft-status', draft.status === '待复核' ? 'draft-status--review' : 'draft-status--draft')}>{draft.status}</span>
                </button>
              ))
            )}
          </div>
          <div className="draft-box-divider" />
          <div className="draft-create">
            <div className="eyebrow">用 AI 起草 · {activeLanguage?.detail ?? ''}</div>
            <p>以当前 SKU 资料与{marketText}的最近评估为依据生成底稿；正文只用所选语言，缺失事实保留同语言的待确认占位符。</p>
            {([
              { type: 'care', label: '起草护理标签', icon: Pencil },
              { type: 'declaration', label: '起草合规声明', icon: FileCheck2 },
              { type: 'quantity', label: '起草数量标识', icon: ClipboardList },
            ] as const).map((action) => {
              const Icon = action.icon;
              return (
                <button type="button" key={action.type} className="create-draft-btn" onClick={() => newDraft(action.type)}>
                  <span><Icon size={15} /> {action.label}</span>
                  <Plus size={15} />
                </button>
              );
            })}
          </div>
        </aside>

        <section className="panel editor-card">
          {!selectedDraft || !editState ? (
            <div className="draft-empty draft-empty--large">
              <FileText size={28} />
              <h3>从一个独立草稿开始</h3>
              <p>选择左侧的「起草护理标签」「起草合规声明」或「起草数量标识」，系统会按当前 SKU 资料生成本地草稿。</p>
            </div>
          ) : (
            <>
              <div className="editor-head">
                <div>
                  <div className="eyebrow">合规标签 · {marketText} · {activeLanguage?.detail}</div>
                  <h2>{selectedDraft.title}</h2>
                </div>
                <Badge tone={selectedDraft.status === '待复核' ? 'amber' : 'green'} dot>
                  {selectedDraft.status} · v{selectedDraft.version.toFixed(1)}
                </Badge>
              </div>
              <div className="editor-form">
                <label className="editor-label" htmlFor="draft-title">草稿标题</label>
                <input
                  id="draft-title"
                  className="text-input editor-title-input"
                  value={editState.title}
                  onChange={(event) => {
                    const value = event.target.value;
                    setEdits((current) => ({
                      ...current,
                      [selectedDraft.id]: { ...editState, title: value, dirty: true },
                    }));
                  }}
                />
                <label className="editor-label" htmlFor="draft-body">草稿正文 · {activeLanguage?.detail}</label>
                <textarea
                  id="draft-body"
                  className="draft-textarea"
                  value={editState.body}
                  spellCheck={false}
                  onChange={(event) => {
                    const value = event.target.value;
                    setEdits((current) => ({
                      ...current,
                      [selectedDraft.id]: { ...editState, body: value, dirty: true },
                    }));
                  }}
                />
              </div>
              <div className="editor-actions">
                <span>保存会生成一个新的草稿版本，旧版本记录保留；法域与语言不会改变。</span>
                <div className="editor-buttons">
                  <button type="button" className="btn btn--ghost" onClick={saveCurrent}>
                    <Save size={15} /> 保存草稿
                  </button>
                  <button
                    type="button"
                    className="btn btn--primary"
                    onClick={submitCurrent}
                    disabled={selectedDraft.status === '待复核' && !editState.dirty}
                  >
                    <Send size={15} /> {selectedDraft.status === '待复核' && !editState.dirty ? '已提交复核' : '提交合规复核'}
                  </button>
                </div>
              </div>
              <div className="editor-foot">
                <span>
                  起草依据：按{marketText}的最近评估（{assessment.counts.pending + assessment.counts.unmet} 项待处理）与当前 SKU 资料起草；
                  正文固定为 {activeLanguage?.detail}。未确认事实保留为该语言的待确认占位符，不混入其他语言或其他法域。
                </span>
                <span>最后更新 {selectedDraft.updatedAt} · {selectedDraft.updatedBy}</span>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}

function RecordsTab({ sku, market, assessment }: { sku: Sku; market: string; assessment: Assessment }) {
  const { drafts, evaluationTimes } = useAppStore();
  const [filter, setFilter] = useState<'all' | 'eval' | 'draft' | 'file'>('all');
  const baseTime = evaluationTimes[assessmentKey(sku.id, market)];
  const events: RecordEvent[] = useMemo(() => {
    const marketText = MARKET_LABEL[market] ?? marketName(market);
    const draftEvents = drafts
      .filter((d) => d.skuId === sku.id && d.market === market)
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
      .slice(0, 4)
      .map((draft, index): RecordEvent => ({
        id: `draft-event-${draft.id}`,
        date: draft.updatedAt.slice(0, 10).replaceAll('/', '-'),
        time: draft.updatedAt.slice(11) || '16:42',
        title: `${draft.status === '待复核' ? '提交合规复核' : '保存草稿'} · ${draft.title}`,
        description: `${draft.updatedBy} · v${draft.version.toFixed(1)} · ${draft.language === 'ms' ? 'Bahasa Melayu' : 'English'} · 草稿记录保留`,
        tone: draft.status === '待复核' ? 'blue' : 'green',
        icon: draft.status === '待复核' ? 'check' : 'draft',
      }));
    const dynamicEval: RecordEvent[] = baseTime ? [{
      id: 'eval-event',
      date: baseTime.slice(0, 10).replaceAll('/', '-'),
      time: baseTime.slice(11) || '16:42',
      title: '重新执行本周评估',
      description: `${marketText} · 1 项已满足 / ${assessment.counts.pending} 项待确认 / ${assessment.counts.unmet} 项尚未满足 · 知识库 ${assessment.kbVersion}`,
      tone: 'green',
      icon: 'flag',
    }] : [];
    const evalEvents: RecordEvent[] = [
      ...dynamicEval,
      {
        id: 'eval-seed-event',
        date: '2026-12-27',
        time: '16:42',
        title: '本周评估已完成',
        description: `${marketText} · 评估版本 ${assessment.version} · ${assessment.kbVersion}`,
        tone: 'green',
        icon: 'flag',
      },
      {
        id: 'file-event-1',
        date: '2026-12-27',
        time: '16:38',
        title: '上传护理标签稿 v2',
        description: `${sku.id}-Care-Label-v2.png · 标签稿 · 待审查`,
        tone: 'amber',
        icon: 'upload',
      },
      {
        id: 'file-event-2',
        date: '2026-12-26',
        time: '11:20',
        title: '更新规格书与 BOM',
        description: `${sku.id}-SPEC-v1.2.pdf · ${sku.id}-BOM-v1.2.pdf`,
        tone: 'blue',
        icon: 'edit',
      },
      {
        id: 'sku-event',
        date: sku.updatedAt,
        time: '09:10',
        title: '更新 SKU 资料',
        description: `${sku.name} · ${sku.fiber} · ${sku.size}`,
        tone: 'gray',
        icon: 'edit',
      },
    ];
    const combined = [...draftEvents, ...evalEvents];
    combined.sort((a, b) => `${b.date} ${b.time}`.localeCompare(`${a.date} ${a.time}`));
    return combined;
  }, [assessment, baseTime, drafts, market, sku]);

  const filtered = events.filter((event) => {
    if (filter === 'all') return true;
    if (filter === 'eval') return event.icon === 'flag';
    if (filter === 'draft') return event.icon === 'draft' || event.icon === 'check';
    return event.icon === 'upload' || event.icon === 'edit';
  });

  const iconFor = (event: RecordEvent) => {
    if (event.icon === 'check') return <BadgeCheck size={16} />;
    if (event.icon === 'draft') return <Pencil size={16} />;
    if (event.icon === 'upload') return <Upload size={16} />;
    if (event.icon === 'flag') return <ShieldCheck size={16} />;
    return <FileText size={16} />;
  };

  return (
    <div className="records-wrap">
      <div className="records-head">
        <div>
          <h2>记录</h2>
          <p>所有评估、草稿和资料变更都会留痕，方便回看出事依据和版本。</p>
        </div>
        <div className="segmented-filter" role="group" aria-label="记录筛选">
          {([
            ['all', '全部'],
            ['eval', '评估'],
            ['draft', '草稿'],
            ['file', '文件'],
          ] as const).map(([value, label]) => (
            <button type="button" key={value} className={filter === value ? 'is-active' : ''} onClick={() => setFilter(value)}>{label}</button>
          ))}
        </div>
      </div>
      <div className="records-layout">
        <section className="panel record-list">
          {filtered.map((event) => (
            <div className="record-row" key={event.id}>
              <div className="record-time"><strong>{event.time}</strong><span>{formatDateCN(event.date)}</span></div>
              <div className={cx('record-marker', `tone-${event.tone}`)}>{iconFor(event)}</div>
              <div className="record-copy"><strong>{event.title}</strong><p>{event.description}</p></div>
            </div>
          ))}
        </section>
        <aside className="panel record-stats">
          <div className="eyebrow">本周空间概览</div>
          <h3>{MARKET_LABEL[market] ?? marketName(market)} · {assessment.week}</h3>
          <div className="record-stat-grid">
            <div><strong>{drafts.filter((d) => d.skuId === sku.id && d.market === market).length}</strong><span>份草稿</span></div>
            <div><strong>{assessment.counts.met + assessment.counts.pending + assessment.counts.unmet}</strong><span>项要求</span></div>
            <div><strong>{assessment.counts.unmet}</strong><span>项未满足</span></div>
            <div><strong>1</strong><span>次本周评估</span></div>
          </div>
          <p>当前评估版本：{assessment.version}<br />知识库：{assessment.kbVersion}</p>
          <div className="record-stat-note"><Info size={14} /><span>记录保存在当前浏览器，用于演示版本留痕流程。</span></div>
        </aside>
      </div>
    </div>
  );
}

function EditSkuModal({
  sku,
  onClose,
  onSave,
}: {
  sku: Sku;
  onClose: () => void;
  onSave: (patch: Partial<Sku>, markets: string[]) => void;
}) {
  const [form, setForm] = useState({
    name: sku.name,
    category: sku.category,
    fiber: sku.fiber,
    weight: sku.weight,
    size: sku.size,
    color: sku.color,
    usage: sku.usage,
    description: sku.description,
    markets: [...sku.markets],
  });
  const [error, setError] = useState('');
  return (
    <Modal
      title="编辑 SKU 资料"
      eyebrow={sku.id}
      description="这些事实会被法域评估和文件起草读取。修改后，对应空间的本周评估需要重新执行。"
      onClose={onClose}
      size="lg"
      footer={
        <div className="modal-actions modal-actions--between">
          <span className="modal-footnote">修改只影响当前演示档案</span>
          <div className="modal-actions">
            <button type="button" className="btn btn--ghost" onClick={onClose}>取消</button>
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => {
                if (!form.name.trim()) { setError('请填写产品名称'); return; }
                if (!form.markets.length) { setError('至少选择一个拟出口法域'); return; }
                onSave(
                  {
                    name: form.name.trim(),
                    category: form.category.trim() || '毛巾',
                    fiber: form.fiber.trim(),
                    weight: form.weight.trim(),
                    size: form.size.trim(),
                    color: form.color.trim(),
                    usage: form.usage.trim(),
                    description: form.description.trim(),
                  },
                  form.markets,
                );
              }}
            >
              <Save size={15} /> 保存资料
            </button>
          </div>
        </div>
      }
    >
      <div className="form-grid">
        <Field label="产品名称" required><input className="text-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
        <Field label="产品品类"><input className="text-input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} /></Field>
        <Field label="纤维成分"><input className="text-input" value={form.fiber} onChange={(e) => setForm({ ...form, fiber: e.target.value })} /></Field>
        <Field label="克重"><input className="text-input" value={form.weight} onChange={(e) => setForm({ ...form, weight: e.target.value })} /></Field>
        <Field label="规格尺寸"><input className="text-input" value={form.size} onChange={(e) => setForm({ ...form, size: e.target.value })} /></Field>
        <Field label="颜色"><input className="text-input" value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} /></Field>
        <Field label="用途"><input className="text-input" value={form.usage} onChange={(e) => setForm({ ...form, usage: e.target.value })} /></Field>
        <Field label="拟出口法域" required>
          <div className="checkbox-group">
            {['AU', 'MY'].map((code) => (
              <label className="checkbox-pill" key={code}>
                <input
                  type="checkbox"
                  checked={form.markets.includes(code)}
                  onChange={(event) => {
                    const next = event.target.checked ? [...new Set([...form.markets, code])] : form.markets.filter((m) => m !== code);
                    setForm({ ...form, markets: next });
                  }}
                />
                {MARKET_LABEL[code]}
              </label>
            ))}
          </div>
        </Field>
        <Field label="产品说明">
          <textarea className="text-area text-area--small" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </Field>
      </div>
      {error && <p className="form-error">{error}</p>}
    </Modal>
  );
}

function ReportModal({
  sku,
  market,
  assessment,
  onClose,
  toast,
}: {
  sku: Sku;
  market: string;
  assessment: Assessment;
  onClose: () => void;
  toast: (message: string, tone?: 'success' | 'info' | 'warn') => void;
}) {
  const marketText = MARKET_LABEL[market] ?? marketName(market);
  const report = [
    `# 合规评估报告草稿`,
    ``,
    `- 产品：${sku.name}（${sku.id}）`,
    `- 目标法域：${marketText}`,
    `- 周窗口：${assessment.week}`,
    `- 评估版本：${assessment.version} · ${assessment.kbVersion}`,
    `- 评估时间：${assessment.evaluatedAt} · ${assessment.evaluatedBy}`,
    `- 状态：待补资料（${assessment.counts.met} 已满足 / ${assessment.counts.pending} 待确认 / ${assessment.counts.unmet} 尚未满足）`,
    ``,
    `> 说明：以下为演示辅助结论，需由合规负责人结合最新原文与业务事实复核。`,
    ``,
    ...assessment.requirements.flatMap((item, index) => [
      `## ${index + 1}. ${item.title} · ${item.status}`,
      ``,
      `- 摘要：${item.summary}`,
      `- 依据与证据：${item.evidence}`,
      `- 建议行动：${item.action}`,
      `- 引用法规：${item.lawIds.map((id) => regulationById(id)?.title ?? id).join('；')}`,
      ``,
    ]),
    `## 本周评估引用`,
    ...assessment.citations.map((citation) => `- ${citation.title} — ${citation.citation}`),
    ``,
    `本文件为本地演示草稿。`,
  ].join('\n');

  const download = () => {
    const blob = new Blob([report], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${sku.id}-${market}-compliance-report-${assessment.version}.md`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    toast('已下载 Markdown 报告草稿', 'success');
  };

  return (
    <Modal
      title="导出报告草稿"
      eyebrow="ASSESSMENT REPORT"
      description="报告为 Markdown 格式，可在下载后继续编辑或交由法务复核。"
      onClose={onClose}
      size="lg"
      footer={
        <div className="modal-actions modal-actions--between">
          <span className="modal-footnote">包含 {assessment.requirements.length} 项要求与引用法规</span>
          <div className="modal-actions">
            <button type="button" className="btn btn--ghost" onClick={onClose}>关闭</button>
            <button type="button" className="btn btn--primary" onClick={download}><Download size={15} /> 下载 Markdown</button>
          </div>
        </div>
      }
    >
      <pre className="report-preview">{report}</pre>
    </Modal>
  );
}

function FilePreviewModal({
  target,
  careLabelText,
  onClose,
}: {
  target: PreviewTarget;
  careLabelText?: string;
  onClose: () => void;
}) {
  const isCareLabel = /care-label/i.test(target.name) || target.label === 'care';
  return (
    <Modal title={target.name} eyebrow="文件预览 · 演示" description={target.meta} onClose={onClose} size="lg">
      {isCareLabel ? (
        <div className="file-preview-label">
          <div className="label-preview-large">
            <div className="label-preview-large-mark">JIELIYA</div>
            <div className="label-preview-large-title">CARE LABEL · AUSTRALIA</div>
            <div className="label-preview-large-rule" />
            <pre>{careLabelText || '暂无护理标签草稿。请先在「文件起草」中创建或编辑草稿。'}</pre>
            <div className="label-preview-large-foot">演示用标签稿 · 待审查 · 须由合规负责人复核</div>
          </div>
        </div>
      ) : (
        <div className="doc-preview-paper">
          <FileText size={28} />
          <h3>{target.name}</h3>
          <p>{target.meta}</p>
          <p>该文件的正文未随演示数据上传；正式使用时可在「相关文件」中上传并关联到当前 SKU 版本。图像、表格和 PDF 均可通过同一入口归档。</p>
          <div className="paper-lines"><span /><span /><span /><span /></div>
        </div>
      )}
    </Modal>
  );
}
