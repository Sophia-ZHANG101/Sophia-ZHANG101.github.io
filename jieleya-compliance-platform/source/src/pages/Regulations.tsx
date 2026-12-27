import { useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Filter,
  Search,
} from 'lucide-react';
import { MARKET_INFO, marketName } from '../data/markets';
import { REGULATIONS, regulationById, searchRegulations } from '../data/regulations';
import { useAppStore } from '../store/AppStore';
import { Badge, cx } from '../components/Ui';
import { formatDateCN, formatDateNumeric } from '../utils';
import type { Regulation, Tone } from '../types';

const CATEGORIES = ['全部', '标签标识', '化学品限制', '进口与海关', '消费者保护', '广告宣称', '可持续', '质量与检测', '贸易管制'];
const STATUSES = ['全部状态', '现行', '已公布 · 尚未生效', '提案', '执法动态'];

const STATUS_TONE: Record<Regulation['status'], Tone> = {
  现行: 'green',
  '已公布 · 尚未生效': 'amber',
  提案: 'blue',
  执法动态: 'red',
};

const FOCUS_MARKETS = ['ALL', 'AU', 'MY', 'CN', 'US', 'EU', 'GB', 'JP', 'VN', 'KZ'];

export default function RegulationsPage() {
  const { regId } = useParams();
  if (regId) return <RegulationDetail regulation={regulationById(regId)} />;
  return <RegulationLibrary />;
}

function RegulationLibrary() {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get('q') ?? '';
  const market = searchParams.get('market') ?? 'ALL';
  const category = searchParams.get('category') ?? '全部';
  const status = searchParams.get('status') ?? '全部状态';
  const [filtersOpen, setFiltersOpen] = useState(false);

  const update = (patch: Record<string, string>) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(patch).forEach(([key, value]) => {
      if (!value || value === 'ALL' || value === '全部' || value === '全部状态') next.delete(key);
      else next.set(key, value);
    });
    setSearchParams(next);
  };

  const results = useMemo(() => {
    return searchRegulations(query, market, category).filter((reg) => status === '全部状态' || reg.status === status);
  }, [category, market, query, status]);

  const clearAll = () => setSearchParams(new URLSearchParams());
  const hasFilters = Boolean(query || market !== 'ALL' || category !== '全部' || status !== '全部状态');

  return (
    <div className="page regulations-page">
      <header className="page-head regulations-head">
        <div>
          <div className="eyebrow">GLOBAL REGULATION LIBRARY</div>
          <h1>全球法规查询</h1>
          <p>中英原文对照，按市场、主题和效力状态筛选；每条法规附核心要求、影响与可执行的下一步。</p>
        </div>
        <div className="reg-library-stats">
          <strong>{REGULATIONS.length}</strong>
          <span>部演示法规</span>
        </div>
      </header>

      <section className="reg-search-panel">
        <div className="reg-search-row">
          <label className="reg-search-box">
            <Search size={19} />
            <input
              value={query}
              onChange={(event) => update({ q: event.target.value })}
              placeholder="搜索法规名称、文号、市场或要求，例如「PFAS」「护理标签」"
              aria-label="搜索法规名称、文号、市场或要求"
            />
            {query && (
              <button type="button" className="search-clear" onClick={() => update({ q: '' })} aria-label="清除搜索">×</button>
            )}
          </label>
          <button type="button" className={cx('btn filter-toggle', filtersOpen && 'is-active')} onClick={() => setFiltersOpen((value) => !value)}>
            <Filter size={15} /> 筛选
          </button>
        </div>
        {filtersOpen && (
          <div className="reg-filter-row">
            <label>
              <span>市场</span>
              <select className="select-input" value={market} onChange={(event) => update({ market: event.target.value })}>
                {FOCUS_MARKETS.map((code) => <option key={code} value={code}>{code === 'ALL' ? '全部市场' : marketName(code)}</option>)}
              </select>
            </label>
            <label>
              <span>主题</span>
              <select className="select-input" value={category} onChange={(event) => update({ category: event.target.value })}>
                {CATEGORIES.map((item) => <option key={item}>{item}</option>)}
              </select>
            </label>
            <label>
              <span>状态</span>
              <select className="select-input" value={status} onChange={(event) => update({ status: event.target.value })}>
                {STATUSES.map((item) => <option key={item}>{item}</option>)}
              </select>
            </label>
          </div>
        )}
        <div className="category-chips" aria-label="按主题筛选">
          {CATEGORIES.slice(0, 8).map((item) => (
            <button type="button" key={item} className={cx('category-chip', category === item && 'is-active')} onClick={() => update({ category: item === '全部' ? '' : item })}>
              {item}
            </button>
          ))}
        </div>
        <div className="reg-result-line">
          <span>找到 <strong>{results.length}</strong> 部法规</span>
          {hasFilters ? (
            <button type="button" className="link-button" onClick={clearAll}>清除全部筛选</button>
          ) : (
            <span>知识库快照 2026-12-26 · 中英对照 · 演示数据</span>
          )}
        </div>
      </section>

      {results.length === 0 ? (
        <div className="empty-state panel">
          <div className="empty-state-icon"><BookOpen size={24} /></div>
          <h2>没有找到匹配的法规</h2>
          <p>试试更短的关键词，或者清除市场和主题筛选。</p>
          <button type="button" className="btn btn--primary" onClick={clearAll}>重新开始</button>
        </div>
      ) : (
        <div className="regulation-grid">
          {results.map((reg) => (
            <Link key={reg.id} to={`/regulations/${reg.id}`} className="regulation-card">
              <div className="regulation-card-top">
                <span className="reg-market-label"><span className={cx('market-flag', `market-flag--${reg.marketCode.toLowerCase()}`)}>{reg.marketCode}</span>{reg.market}</span>
                <Badge tone={STATUS_TONE[reg.status]} dot>{reg.status}</Badge>
              </div>
              <h2>{reg.title}</h2>
              {reg.originalTitle && <p className="regulation-original">{reg.originalTitle}</p>}
              <p className="regulation-summary">{reg.summary}</p>
              <div className="regulation-card-tags">
                <Badge tone="gray">{reg.category}</Badge>
                <Badge tone="gray">{reg.legalWeight}</Badge>
              </div>
              <div className="regulation-card-foot">
                <span>{reg.docNo ?? reg.source}</span>
                <span>生效 {formatDateNumeric(reg.effective)}</span>
                <ChevronRight size={15} />
              </div>
            </Link>
          ))}
        </div>
      )}

      <footer className="home-disclaimer">
        <span className="status-dot" />
        知识库为演示数据，不构成法律意见。法规适用前请核对官方原文，并由合规负责人确认。
      </footer>
    </div>
  );
}

function RegulationDetail({ regulation }: { regulation?: Regulation }) {
  const { skus, toast } = useAppStore();
  const [languageView, setLanguageView] = useState<'zh' | 'original'>('zh');
  if (!regulation) {
    return (
      <div className="page">
        <div className="empty-state panel">
          <div className="empty-state-icon"><BookOpen size={24} /></div>
          <h2>没有找到这部法规</h2>
          <p>返回法规库，选择另一部法规查看。</p>
          <Link className="btn btn--primary" to="/regulations">返回法规库</Link>
        </div>
      </div>
    );
  }
  const isChinese = regulation.marketCode === 'CN';
  const related = (regulation.relatedSkus ?? []).map((id) => skus.find((sku) => sku.id === id)).filter(Boolean);
  const similar = REGULATIONS.filter((item) => item.id !== regulation.id && (item.marketCode === regulation.marketCode || item.category === regulation.category)).slice(0, 4);
  const citation = `${regulation.title}${regulation.docNo ? `（${regulation.docNo}）` : ''}，${regulation.source}，${regulation.status}，生效日期：${regulation.effective}。检索自洁丽雅出海合规平台演示知识库（快照 2026-12-26）。`;

  const copyCitation = async () => {
    try {
      await navigator.clipboard.writeText(citation);
      toast('已复制法规引用', 'success');
    } catch {
      toast('浏览器未允许剪贴板访问，请手动选择文本来复制', 'warn');
    }
  };

  return (
    <div className="page regulation-detail-page">
      <Link className="back-link" to="/regulations"><ChevronLeft size={15} /> 全球法规查询</Link>
      <header className="regulation-detail-head">
        <div className="regulation-detail-tags">
          <span className="reg-market-label"><span className={cx('market-flag', `market-flag--${regulation.marketCode.toLowerCase()}`)}>{regulation.marketCode}</span>{regulation.market}</span>
          <Badge tone={STATUS_TONE[regulation.status]} dot>{regulation.status}</Badge>
          <Badge tone="gray">{regulation.category}</Badge>
          <Badge tone="gray">{regulation.legalWeight}</Badge>
        </div>
        <h1>{regulation.title}</h1>
        {regulation.originalTitle && <p className="regulation-detail-original">{regulation.originalTitle}</p>}
        <div className="regulation-meta">
          {regulation.docNo && <span><strong>文号</strong> {regulation.docNo}</span>}
          <span><strong>来源</strong> {regulation.source}</span>
          <span><CalendarDays size={14} /><strong>公布</strong> {formatDateCN(regulation.published)}</span>
          <span><CalendarDays size={14} /><strong>生效</strong> {formatDateCN(regulation.effective)}</span>
        </div>
      </header>

      <div className="regulation-detail-layout">
        <div className="regulation-detail-main">
          <section className="law-summary-card">
            <div className="eyebrow">核心摘要</div>
            <p>{regulation.summary}</p>
            <div className="law-tags">{regulation.tags.map((tag) => <Badge key={tag} tone="gray">#{tag}</Badge>)}</div>
          </section>

          <section className="law-section">
            <div className="law-section-head">
              <span className="law-section-index">01</span>
              <h2>核心要求</h2>
            </div>
            <ol className="law-requirements">
              {regulation.coreRequirements.map((requirement) => (
                <li key={requirement}><span>{requirement}</span></li>
              ))}
            </ol>
          </section>

          <section className="law-section">
            <div className="law-section-head">
              <span className="law-section-index">02</span>
              <h2>对企业的影响</h2>
            </div>
            <div className="impact-box">
              <p>{regulation.impact}</p>
            </div>
          </section>

          <section className="law-section">
            <div className="law-section-head">
              <span className="law-section-index">03</span>
              <h2>建议行动</h2>
            </div>
            <ol className="law-actions">
              {regulation.actions.map((action) => (
                <li key={action}><span className="action-check"><Check size={12} /></span><span>{action}</span></li>
              ))}
            </ol>
          </section>

          <section className="law-section law-text-section">
            <div className="law-section-head">
              <span className="law-section-index">04</span>
              <h2>{isChinese ? '原文摘录' : '原文与参考翻译'}</h2>
              {!isChinese && (
                <div className="view-toggle law-lang-toggle" role="group" aria-label="法规原文语言">
                  <button type="button" className={languageView === 'zh' ? 'is-active' : ''} onClick={() => setLanguageView('zh')}>中文参考</button>
                  <button type="button" className={languageView === 'original' ? 'is-active' : ''} onClick={() => setLanguageView('original')}>原文</button>
                </div>
              )}
            </div>
            <div className="law-text-box">
              <div className="law-text-label">{isChinese ? '原文摘录（演示版）' : languageView === 'zh' ? '中文参考翻译' : '原文摘录'}</div>
              <p>{isChinese ? regulation.originalText : languageView === 'zh' ? regulation.zhText : regulation.originalText}</p>
              {!isChinese && languageView === 'zh' && <div className="law-translation-note">参考翻译由知识库生成，仅供理解，法律效力以官方原文为准。</div>}
            </div>
          </section>

          <div className="law-disclaimer">
            <strong>演示数据说明</strong>
            <p>本页内容为演示知识库中的整理内容，不构成法律意见。法规可能更新、修订或废止，正式适用前请核对官方原文并取得法务确认。</p>
          </div>
        </div>

        <aside className="regulation-detail-side">
          <section className="panel side-card">
            <div className="eyebrow">引用此法规</div>
            <blockquote>{citation}</blockquote>
            <button type="button" className="btn btn--soft full-width" onClick={copyCitation}><Copy size={14} /> 复制引用</button>
          </section>

          <section className="panel side-card">
            <div className="eyebrow">相关 SKU</div>
            {related.length > 0 ? (
              <div className="law-sku-list">
                {related.map((sku) => sku && (
                  <Link key={sku.id} to={`/workbench/${sku.id}`} className="law-sku-row">
                    <span><strong>{sku.name}</strong><small>{sku.id} · {sku.category}</small></span>
                    <ChevronRight size={14} />
                  </Link>
                ))}
              </div>
            ) : (
              <p className="side-note">尚未关联具体 SKU。可前往工作台，在评估中验收本法规。</p>
            )}
            <Link to="/workbench" className="link-button">打开工作台 <ArrowRight size={14} /></Link>
          </section>

          <section className="panel side-card">
            <div className="eyebrow">同类或同市场法规</div>
            <div className="related-law-list">
              {similar.map((item) => (
                <Link key={item.id} to={`/regulations/${item.id}`}>
                  <span>{item.title}</span>
                  <ChevronRight size={13} />
                </Link>
              ))}
            </div>
          </section>

          <section className="panel side-card law-source-card">
            <div className="eyebrow">知识库信息</div>
            <div><span>法律效力</span><strong>{regulation.legalWeight}</strong></div>
            <div><span>主题</span><strong>{regulation.category}</strong></div>
            <div><span>市场</span><strong>{MARKET_INFO[regulation.marketCode]?.name ?? regulation.market}</strong></div>
            <div><span>快照日期</span><strong>2026-12-26</strong></div>
          </section>
        </aside>
      </div>
    </div>
  );
}
