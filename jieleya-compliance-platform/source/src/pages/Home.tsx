import { useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  BellRing,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Globe2,
  Package,
  Search,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import { COMPLIANCE_ALERTS, QUICK_PROMPTS, WORK_TASKS } from '../data/home';
import { MARKET_INFO, marketName } from '../data/markets';
import { REGULATIONS } from '../data/regulations';
import { useAppStore, useGreetingText } from '../store/AppStore';
import { ProductIllustration } from '../components/ProductIllustration';
import { Badge, Modal, cx } from '../components/Ui';

interface QuickMatch {
  skuId: string;
  market: string;
  tab: 'assessment' | 'drafting' | 'sku' | 'status';
  monitor: boolean;
  regs: boolean;
}

function routePrompt(prompt: string, skus: ReturnType<typeof useAppStore>['skus']): QuickMatch {
  const normalized = prompt.replaceAll(' ', '');
  const matchedSku =
    [...skus]
      .sort((a, b) => b.name.length - a.name.length)
      .find((sku) => normalized.includes(sku.name.replaceAll(' ', ''))) ??
    (normalized.includes('儿童') || normalized.includes('连帽') ? skus.find((s) => s.id === 'JLY-TW-034') : undefined) ??
    (normalized.includes('礼盒') ? skus.find((s) => s.id === 'JLY-GF-047') : undefined) ??
    (normalized.includes('方巾') ? skus.find((s) => s.id === 'JLY-TW-012') : undefined) ??
    skus.find((s) => s.id === 'JLY-TW-001') ??
    skus[0];
  const market = normalized.includes('马来') ? 'MY' : 'AU';
  const tab = /起草|标签|声明|译文/.test(normalized)
    ? 'drafting'
    : /资料|BOM|检测报告|上传/.test(normalized)
      ? 'sku'
      : /评估|风险|合规状态|能不能|可以卖/.test(normalized)
        ? 'assessment'
        : 'status';
  return {
    skuId: matchedSku.id,
    market,
    tab,
    monitor: /监控|总览|简报|重点市场/.test(normalized),
    regs: /法规|条例|变化|要求|监控/.test(normalized),
  };
}

export default function HomePage() {
  const { skus } = useAppStore();
  const greeting = useGreetingText();
  const navigate = useNavigate();
  const [expanded, setExpanded] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [focused, setFocused] = useState(false);
  const [resultPrompt, setResultPrompt] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const uploadRef = useRef<HTMLInputElement>(null);
  const visibleTasks = expanded ? WORK_TASKS : WORK_TASKS.slice(0, 4);
  const match = useMemo(() => (resultPrompt ? routePrompt(resultPrompt, skus) : null), [resultPrompt, skus]);
  const selectedSku = match ? skus.find((s) => s.id === match.skuId) : undefined;

  const runPrompt = (value: string) => {
    const trimmed = value.trim();
    if (!trimmed) {
      textareaRef.current?.focus();
      return;
    }
    setPrompt(trimmed);
    setFocused(false);
    setResultPrompt(trimmed);
  };

  const choosePrompt = (value: string) => {
    setPrompt(value);
    setFocused(false);
    textareaRef.current?.focus();
  };

  const applyShortcut = (kind: 'package' | 'globe' | 'upload') => {
    if (kind === 'package') {
      setPickerOpen(true);
      return;
    }
    if (kind === 'globe') {
      choosePrompt('查看本周澳大利亚和马来西亚的法规变化');
      return;
    }
    if (uploadRef.current) {
      uploadRef.current.click();
    }
  };

  const matchedRegs = match?.regs
    ? REGULATIONS.filter((r) => r.marketCode === match.market).slice(0, 3)
    : [];

  return (
    <div className="page home-page">
      <input
        ref={uploadRef}
        type="file"
        accept=".pdf,.png,.jpg,.jpeg,.xlsx,.xls,.docx"
        className="visually-hidden"
        tabIndex={-1}
        onChange={(event) => {
          const fileName = event.target.files?.[0]?.name;
          event.target.value = '';
          if (fileName) {
            navigate('/workbench/JLY-TW-001?space=au&tab=sku');
          }
        }}
      />

      <section className="home-hero" aria-labelledby="home-greeting">
        <div className="home-hero-kicker">JIELIYA GLOBAL COMPLIANCE</div>
        <h1 id="home-greeting">
          {greeting}，SophiaZ<span className="greeting-dot">。</span>
        </h1>
        <div
          className={cx('composer', focused && 'is-focused')}
          onFocus={() => setFocused(true)}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(false);
          }}
        >
          <textarea
            ref={textareaRef}
            value={prompt}
            rows={1}
            placeholder="描述你想完成的合规工作..."
            aria-label="描述你想完成的合规工作"
            onChange={(event) => setPrompt(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && !event.shiftKey) {
                event.preventDefault();
                runPrompt(prompt);
              }
            }}
          />
          <div className="composer-bottom">
            <div className="composer-tools">
              <button type="button" className="composer-icon-btn" aria-label="选择产品或 SKU" title="选择产品或 SKU" onClick={() => applyShortcut('package')}>
                <Package size={17} />
              </button>
              <button
                type="button"
                className="composer-icon-btn"
                aria-label="查看本周法规变化"
                title="查看本周法规变化"
                onClick={() => {
                  runPrompt('查看本周澳大利亚和马来西亚的法规变化');
                }}
              >
                <Globe2 size={17} />
              </button>
              <button type="button" className="composer-icon-btn" aria-label="上传合规材料" title="上传合规材料" onClick={() => applyShortcut('upload')}>
                <Upload size={17} />
              </button>
            </div>
            <div className="composer-actions">
              <button
                type="button"
                className="composer-mode"
                onClick={() => runPrompt(prompt.trim() || '评估新疆长绒棉纯棉毛巾出口澳大利亚的合规风险')}
              >
                <ShieldCheck size={14} /> 市场评估
              </button>
              <button
                type="button"
                className="composer-submit"
                aria-label="开始处理"
                title="开始处理"
                onClick={() => runPrompt(prompt)}
              >
                <ArrowUpRight size={18} />
              </button>
            </div>
          </div>
          {focused && (
            <div className="composer-suggestions" aria-label="快捷指令">
              {QUICK_PROMPTS.map((item) => (
                <button key={item} type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => choosePrompt(item)}>
                  <Search size={13} />
                  <span>{item}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="home-grid" aria-label="合规工作摘要">
        <article className="card home-card">
          <header className="home-card-head">
            <div className="home-card-heading">
              <span className="section-icon">
                <BellRing size={18} />
              </span>
              <div>
                <h2>工作提醒</h2>
                <p>{WORK_TASKS.length} 项待办 · {WORK_TASKS.filter((task) => task.priority === '高').length} 项高优先级</p>
              </div>
            </div>
            <div className="home-count">
              <strong>{WORK_TASKS.length}</strong>
              <span>待办</span>
            </div>
          </header>

          <div className="task-list">
            {visibleTasks.map((task) => (
              <Link className="task-row" key={task.id} to={task.target}>
                <ProductIllustration variant={task.illustration ?? 'towel-cream'} className="task-thumb" />
                <div className="task-main">
                  <strong>{task.title}</strong>
                  <span>{task.skuName}</span>
                </div>
                <div className="task-side">
                  <span className="task-due">{task.due}</span>
                  <Badge tone={task.tone} dot>{task.status}</Badge>
                </div>
                <ChevronRight size={16} className="row-chevron" />
              </Link>
            ))}
          </div>

          <footer className="home-card-foot">
            <button type="button" className="link-button" onClick={() => setExpanded((value) => !value)} aria-expanded={expanded}>
              {expanded ? '收起工作' : '查看全部工作'} {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>
            <span>按优先级与到期时间排列</span>
          </footer>
        </article>

        <article className="card home-card compliance-card">
          <header className="home-card-head">
            <div className="home-card-heading">
              <span className="section-icon section-icon--green">
                <Globe2 size={18} />
              </span>
              <div>
                <h2>全球合规监控的重要提醒</h2>
                <p>澳大利亚 · 马来西亚 · 持续监控中</p>
              </div>
            </div>
            <div className="home-count">
              <strong>{COMPLIANCE_ALERTS.length}</strong>
              <span>条提醒</span>
            </div>
          </header>

          <div className="alert-list">
            {COMPLIANCE_ALERTS.map((alert) => (
              <Link className="alert-row" key={alert.id} to={alert.target}>
                <span className={cx('market-flag', `market-flag--${alert.marketCode.toLowerCase()}`)}>{alert.marketCode}</span>
                <div className="alert-main">
                  <div className="alert-overline">
                    <Badge tone={alert.badgeTone}>{alert.badge}</Badge>
                    <span>{alert.meta}</span>
                  </div>
                  <strong>{alert.title}</strong>
                  <small>{alert.date}</small>
                </div>
                <ChevronRight size={16} className="row-chevron" />
              </Link>
            ))}
          </div>

          <div className="compliance-card-spacer" />
          <footer className="home-card-foot home-card-foot--compliance">
            <Link className="link-button" to="/monitor">
              <Globe2 size={14} /> 打开全球合规监控 <ChevronRight size={14} />
            </Link>
            <span>已收录 澳大利亚 · 马来西亚</span>
          </footer>
        </article>
      </section>

      <footer className="home-disclaimer">
        <span className="status-dot" />
        本地演示：产品与流程为样例数据，法规来自知识库首版 · 字体 MiSans VF（小米官方 CDN）
      </footer>

      {pickerOpen && (
        <Modal
          title="选择要处理的 SKU"
          eyebrow="WORKBENCH"
          description="选择后会带着该产品的合规工作入口回到输入框，也可以直接打开工作台。"
          onClose={() => setPickerOpen(false)}
          size="lg"
        >
          <div className="picker-list">
            {skus.slice(0, 8).map((sku) => (
              <button
                key={sku.id}
                type="button"
                className="picker-row"
                onClick={() => {
                  setPrompt(`评估${sku.name}出口澳大利亚的合规风险`);
                  setPickerOpen(false);
                  textareaRef.current?.focus();
                }}
              >
                <ProductIllustration variant={sku.illustration} className="picker-thumb" />
                <span className="picker-copy">
                  <strong>{sku.name}</strong>
                  <small>{sku.id} · {sku.category} · {sku.markets.map(marketName).join('、')}</small>
                </span>
                <Badge tone={sku.status === '存在待补资料' ? 'red' : sku.status === '待补资料' ? 'amber' : 'gray'} dot>
                  {sku.status}
                </Badge>
                <ArrowRight size={15} className="row-chevron" />
              </button>
            ))}
          </div>
          <div className="picker-foot">
            <Link to="/workbench" className="link-button" onClick={() => setPickerOpen(false)}>
              打开全部工作台 <ChevronRight size={14} />
            </Link>
          </div>
        </Modal>
      )}

      {resultPrompt && match && selectedSku && (
        <Modal
          title="已找到可执行的工作入口"
          eyebrow="QUICK ROUTE · 演示"
          description="演示版不调用外部大模型。系统根据你的描述匹配到以下工作入口，你可以直接打开继续处理。"
          onClose={() => setResultPrompt(null)}
          size="lg"
          footer={
            <div className="modal-actions modal-actions--between">
              <span className="modal-footnote">提示：可继续在输入框里修改描述</span>
              <button type="button" className="btn btn--ghost" onClick={() => setResultPrompt(null)}>
                关闭
              </button>
            </div>
          }
        >
          <div className="quick-result">
            <div className="quick-query">
              <Search size={15} />
              <span>{resultPrompt}</span>
            </div>
            <div className="quick-target">
              <ProductIllustration variant={selectedSku.illustration} className="quick-thumb" />
              <div className="quick-target-main">
                <span className="eyebrow">建议先看</span>
                <strong>{selectedSku.name}</strong>
                <p>
                  {selectedSku.id} · {selectedSku.category} · {marketName(match.market)}法域空间
                </p>
              </div>
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => {
                  setResultPrompt(null);
                  navigate(`/workbench/${selectedSku.id}?space=${match.market.toLowerCase()}&tab=${match.tab}`);
                }}
              >
                打开工作台 <ArrowUpRight size={15} />
              </button>
            </div>
            <div className="quick-actions">
              <button
                type="button"
                className="quick-action-card"
                onClick={() => {
                  setResultPrompt(null);
                  navigate(`/workbench/${selectedSku.id}?space=${match.market.toLowerCase()}&tab=assessment`);
                }}
              >
                <span className="quick-action-icon"><ShieldCheck size={17} /></span>
                <span>
                  <strong>查看合规评估</strong>
                  <small>逐项查看已满足、待确认与尚未满足的要求</small>
                </span>
                <ArrowRight size={15} />
              </button>
              {match.regs && (
                <button
                  type="button"
                  className="quick-action-card"
                  onClick={() => {
                    setResultPrompt(null);
                    navigate('/monitor?tab=regulations');
                  }}
                >
                  <span className="quick-action-icon quick-action-icon--green"><Globe2 size={17} /></span>
                  <span>
                    <strong>查看法规变化</strong>
                    <small>{marketName(match.market)}相关的本周变化与行动建议</small>
                  </span>
                  <ArrowRight size={15} />
                </button>
              )}
              <Link
                className="quick-action-card"
                to={`/regulations?market=${match.market}`}
                onClick={() => setResultPrompt(null)}
              >
                <span className="quick-action-icon quick-action-icon--blue"><Search size={17} /></span>
                <span>
                  <strong>查询法规原文</strong>
                  <small>中英对照、核心要求与企业行动指引</small>
                </span>
                <ArrowRight size={15} />
              </Link>
            </div>
            {matchedRegs.length > 0 && (
              <div className="quick-law-list">
                <div className="eyebrow">可能相关的法规</div>
                {matchedRegs.map((reg) => (
                  <Link key={reg.id} to={`/regulations/${reg.id}`} onClick={() => setResultPrompt(null)}>
                    <span>{reg.title}</span>
                    <ChevronRight size={14} />
                  </Link>
                ))}
              </div>
            )}
            <p className="quick-disclaimer">
              以上为演示分派建议。{MARKET_INFO[match.market]?.name ?? ''}的最终判断请以工作台中的最新评估和法务确认为准。
            </p>
          </div>
        </Modal>
      )}
    </div>
  );
}
