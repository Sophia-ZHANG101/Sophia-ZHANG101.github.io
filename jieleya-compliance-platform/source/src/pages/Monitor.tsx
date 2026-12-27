import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CalendarClock,
  Check,
  ChevronDown,
  ChevronRight,
  CircleAlert,
  ClipboardList,
  Download,
  FileText,
  Globe2,
  Info,
  Map as MapIcon,
  RefreshCw,
  Search,
  Table2,
  TriangleAlert,
  X,
} from 'lucide-react';
import { MARKET_GROUPS, MARKET_INFO, marketName } from '../data/markets';
import {
  IRRELEVANT_CHANGES,
  PL_STATUS_LABEL,
  PL_STATUS_TONE,
  PRODUCT_GROUP_ORDER,
  PRODUCT_LINES,
  REG_CHANGES,
  RISK_ITEMS,
  UPCOMING_DATES,
  aggregateLineStatus,
  statusForMarket,
} from '../data/monitor';
import { regulationById } from '../data/regulations';
import { useAppStore } from '../store/AppStore';
import { WorldMap } from '../components/WorldMap';
import {
  Badge,
  Drawer,
  Field,
  Modal,
  cx,
} from '../components/Ui';
import { countdownLabel, daysUntil, formatDateNumeric } from '../utils';
import type { ProductLine, ProductLineStatus, RegChange, RiskItem, Tone } from '../types';

type MonitorTab = 'overview' | 'products' | 'regulations';

const MONITOR_TABS: { key: MonitorTab; label: string }[] = [
  { key: 'overview', label: '合规总览' },
  { key: 'products', label: '产品线' },
  { key: 'regulations', label: '法规变化' },
];

const RELEVANCE_TONE: Record<RegChange['relevance'], Tone> = {
  有关: 'green',
  可能有关: 'amber',
  无关: 'gray',
};

const MARKET_FILTERS = ['ALL', 'CN', 'US', 'EU'];

function statusIcon(status: ProductLineStatus) {
  if (status === 'restricted') return <X size={11} strokeWidth={3} />;
  if (status === 'banned') return <X size={11} strokeWidth={3} />;
  if (status === 'compliant') return <Check size={11} strokeWidth={3} />;
  if (status === 'pending') return <CircleAlert size={11} strokeWidth={2.5} />;
  return <CircleAlert size={11} strokeWidth={2.5} />;
}

export default function MonitorPage() {
  const { focusMarkets, setFocusMarkets, scheduledActions, ignoreChange, restoreChange, scheduleAction, ignoredChanges, toast } = useAppStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const rawTab = searchParams.get('tab') as MonitorTab | null;
  const tab: MonitorTab = MONITOR_TABS.some((item) => item.key === rawTab) ? (rawTab as MonitorTab) : 'overview';
  const [focusOpen, setFocusOpen] = useState(false);
  const [briefOpen, setBriefOpen] = useState(false);
  const [sourcesOpen, setSourcesOpen] = useState(false);
  const [riskDetail, setRiskDetail] = useState<RiskItem | null>(null);
  const [scheduleTarget, setScheduleTarget] = useState<RegChange | null>(null);
  const [mapMarket, setMapMarket] = useState<string | null>(null);
  const [mapSearch, setMapSearch] = useState('');

  const setTab = (next: MonitorTab) => {
    const params = new URLSearchParams();
    params.set('tab', next);
    setSearchParams(params);
  };

  const goProducts = (query: string) => {
    const params = new URLSearchParams({ tab: 'products' });
    if (query) params.set('q', query);
    setSearchParams(params);
  };

  const openSchedule = (change: RegChange) => setScheduleTarget(change);
  const doIgnore = (change: RegChange) => {
    ignoreChange(change.id);
    toast(`已忽略「${change.title}」，可在「已忽略」中恢复`, 'info');
  };
  const doRestore = (change: RegChange) => {
    restoreChange(change.id);
    toast(`已恢复跟踪「${change.title}」`, 'success');
  };
  const doSchedule = (change: RegChange, owner: string, due: string, note: string) => {
    scheduleAction({ changeId: change.id, owner, due, note });
    setScheduleTarget(null);
    toast(`已安排处理：${change.title}`, 'success');
  };

  return (
    <div className="page monitor-page">
      <header className="page-head monitor-head">
        <div>
          <div className="eyebrow">GLOBAL COMPLIANCE MONITOR</div>
          <div className="monitor-title-row">
            <h1>全球合规监控</h1>
            <span className="legal-unconfirmed">未经法务确认</span>
          </div>
          <p>重点市场 {focusMarkets.length} 个 · 数据快照 2026-12-26 · 持续监控中</p>
        </div>
        <div className="page-head-tools">
          <button type="button" className="btn" onClick={() => setFocusOpen(true)}>
            <Globe2 size={15} /> 重点市场
          </button>
          <button type="button" className="btn btn--primary" onClick={() => setBriefOpen(true)}>
            <FileText size={15} /> 本周简报
          </button>
        </div>
      </header>

      <div className="monitor-tabs" role="tablist" aria-label="合规监控内容">
        {MONITOR_TABS.map((item) => (
          <button
            key={item.key}
            type="button"
            role="tab"
            aria-selected={tab === item.key}
            className={cx('monitor-tab', tab === item.key && 'is-active')}
            onClick={() => setTab(item.key)}
          >
            {item.label}
          </button>
        ))}
      </div>

      <button type="button" className="monitor-alert" onClick={() => setSourcesOpen(true)}>
        <CircleAlert size={15} />
        <span>监控中断：国家标准全文公开系统、日本消费者厅</span>
        <small>2 个信源暂时无法访问 · 查看信源状态</small>
        <ChevronRight size={15} />
      </button>

      {tab === 'overview' && (
        <OverviewTab
          focusMarkets={focusMarkets}
          onOpenMarkets={() => setFocusOpen(true)}
          onOpenBrief={() => setBriefOpen(true)}
          onOpenRisk={setRiskDetail}
          onGoProducts={goProducts}
          onSelectMapMarket={setMapMarket}
          mapSearch={mapSearch}
          setMapSearch={setMapSearch}
        />
      )}
      {tab === 'products' && (
        <ProductsTab focusMarkets={focusMarkets} onOpenMarkets={() => setFocusOpen(true)} />
      )}
      {tab === 'regulations' && (
        <ChangesTab
          focusMarkets={focusMarkets}
          scheduledActions={scheduledActions}
          ignoredChanges={ignoredChanges}
          onOpenSchedule={openSchedule}
          onIgnore={doIgnore}
          onRestore={doRestore}
        />
      )}

      {focusOpen && (
        <FocusMarketModal
          current={focusMarkets}
          onClose={() => setFocusOpen(false)}
          onSave={(next) => {
            setFocusMarkets(next);
            setFocusOpen(false);
            toast(`已更新重点市场：${next.length} 个市场`, 'success');
          }}
        />
      )}

      {briefOpen && (
        <BriefModal
          onClose={() => setBriefOpen(false)}
          onGo={(next) => { setBriefOpen(false); setTab(next); }}
          onOpenFocus={() => { setBriefOpen(false); setFocusOpen(true); }}
        />
      )}

      {sourcesOpen && <SourcesModal onClose={() => setSourcesOpen(false)} />}

      {riskDetail && <RiskModal risk={riskDetail} onClose={() => setRiskDetail(null)} />}

      {scheduleTarget && (
        <ScheduleActionModal
          change={scheduleTarget}
          initial={scheduledActions.find((item) => item.changeId === scheduleTarget.id)}
          onClose={() => setScheduleTarget(null)}
          onSave={(owner, due, note) => doSchedule(scheduleTarget, owner, due, note)}
        />
      )}

      {mapMarket && (
        <MarketDetailDrawer
          code={mapMarket}
          onClose={() => setMapMarket(null)}
          onGoProducts={() => { setMapMarket(null); goProducts(''); }}
          focusMarkets={focusMarkets}
          setFocusMarkets={setFocusMarkets}
          toast={toast}
        />
      )}
    </div>
  );
}

function OverviewTab({
  focusMarkets,
  onOpenMarkets,
  onOpenBrief,
  onOpenRisk,
  onGoProducts,
  onSelectMapMarket,
  mapSearch,
  setMapSearch,
}: {
  focusMarkets: string[];
  onOpenMarkets: () => void;
  onOpenBrief: () => void;
  onOpenRisk: (risk: RiskItem) => void;
  onGoProducts: (q: string) => void;
  onSelectMapMarket: (code: string) => void;
  mapSearch: string;
  setMapSearch: (value: string) => void;
}) {
  const [view, setView] = useState<'matrix' | 'map'>('matrix');
  const [focusGroup, setFocusGroup] = useState<string | null>(null);
  const compliantMarkets = focusMarkets.filter((code) =>
    PRODUCT_LINES.every((line) => statusForMarket(line, code) === 'compliant'),
  ).length;
  const usInFocus = focusMarkets.includes('US');
  const usRestricted = PRODUCT_LINES.filter((line) => ['restricted', 'banned'].includes(statusForMarket(line, 'US'))).length;
  const reportCount = PRODUCT_LINES.filter((line) => line.hasTestReport).length;
  const focusSet = new Set(focusMarkets);

  return (
    <>
      <section className="metric-grid" aria-label="监控指标">
        <article className="metric-card metric-card--green">
          <div className="metric-label">市场确认合规</div>
          <div className="metric-value"><strong>{compliantMarkets}</strong><span>/{focusMarkets.length}</span></div>
          <div className="metric-note">所有产品线均已完成人工确认的市场</div>
        </article>
        <article className="metric-card metric-card--red">
          <div className="metric-label">美国受限或不可销售</div>
          <div className="metric-value"><strong>{usInFocus ? usRestricted : '—'}</strong><span>/{PRODUCT_LINES.length}</span></div>
          <div className="metric-note">{usInFocus ? '美国在重点市场中 · 需优先处理' : '美国不在当前重点市场中'}</div>
        </article>
        <article className="metric-card">
          <div className="metric-label">产品线已录检测报告</div>
          <div className="metric-value"><strong>{reportCount}</strong><span>/{PRODUCT_LINES.length}</span></div>
          <div className="metric-note">当前数据快照中已登记并关联的检测报告</div>
        </article>
        <article className="metric-card">
          <div className="metric-label">法规已由法务确认</div>
          <div className="metric-value"><strong>0</strong><span>/36</span></div>
          <div className="metric-note">本周需要法务逐条确认的法规结论</div>
        </article>
      </section>

      <div className="monitor-overview-grid">
        <section className="panel access-panel">
          <div className="panel-head access-head">
            <div>
              <h2>市场准入</h2>
              <p>按产品大类查看各重点市场的当前准入判断</p>
            </div>
            <div className="view-toggle" role="group" aria-label="市场准入视图">
              <button type="button" className={view === 'matrix' ? 'is-active' : ''} onClick={() => setView('matrix')}>
                <Table2 size={14} /> 矩阵
              </button>
              <button type="button" className={view === 'map' ? 'is-active' : ''} onClick={() => setView('map')}>
                <MapIcon size={14} /> 地图
              </button>
            </div>
          </div>

          {focusMarkets.length === 0 ? (
            <div className="empty-state empty-state--small">
              <h2>尚未选择重点市场</h2>
              <p>选择重点市场后，这里会显示各产品大类的准入判断。</p>
              <button type="button" className="btn btn--primary" onClick={onOpenMarkets}>选择重点市场</button>
            </div>
          ) : view === 'matrix' ? (
            <div className="matrix-wrap">
              <table className="matrix-table">
                <thead>
                  <tr>
                    <th className="matrix-first-col">产品大类</th>
                    {focusMarkets.map((code) => (
                      <th key={code}>{marketName(code)}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {PRODUCT_GROUP_ORDER.map((group) => {
                    const lines = PRODUCT_LINES.filter((line) => line.group === group);
                    return (
                      <tr key={group}>
                        <th scope="row" className="matrix-group-cell">
                          <button type="button" onClick={() => onGoProducts(group)}>
                            <strong>{group}</strong>
                            <small>{lines.length} 条线 <ChevronRight size={12} /></small>
                          </button>
                        </th>
                        {focusMarkets.map((code) => {
                          const status = aggregateLineStatus(lines.map((line) => statusForMarket(line, code)));
                          const bannedCount = lines.filter((line) => statusForMarket(line, code) === 'banned').length;
                          return (
                            <td key={code}>
                              <button
                                type="button"
                                className={cx('matrix-cell', `tone-${PL_STATUS_TONE[status]}`)}
                                onClick={() => onGoProducts(group)}
                                title={`${group} · ${marketName(code)}`}
                              >
                                <span className="matrix-status">
                                  <span className="matrix-status-icon">{statusIcon(status)}</span>
                                  {PL_STATUS_LABEL[status]}
                                </span>
                                <small>
                                  {status === 'pending' && `${lines.filter((line) => statusForMarket(line, code) === 'pending').length} 条线待补齐`}
                                  {status === 'restricted' && (bannedCount ? `${bannedCount} 条不可销售` : '需核对限制要求')}
                                  {status === 'banned' && '当前不可销售'}
                                  {status === 'insufficient' && '缺资料，待核对'}
                                  {status === 'compliant' && '已确认合规'}
                                </small>
                              </button>
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <p className="table-hint">颜色为重点市场状态。点击产品大类可查看对应产品线与核对明细；结论以法务确认为准。</p>
            </div>
          ) : (
            <div className="map-view-wrap">
              <div className="map-toolbar">
                <label className="search-box search-box--compact">
                  <Search size={15} />
                  <input value={mapSearch} onChange={(event) => setMapSearch(event.target.value)} placeholder="搜索国家或地区" aria-label="搜索国家或地区" />
                </label>
                <span className="map-scope-label">全球视角 · 重点市场高亮</span>
              </div>
              <WorldMap focusMarkets={focusMarkets} onSelectMarket={onSelectMapMarket} searchQuery={mapSearch} />
            </div>
          )}
        </section>

        <aside className="panel risk-panel">
          <div className="risk-panel-head">
            <div>
              <div className="eyebrow">风险事项</div>
              <h2>需关注</h2>
            </div>
            <Badge tone="amber">7 项待决定</Badge>
          </div>
          <div className="risk-list">
            {RISK_ITEMS.map((risk) => (
              <button type="button" className="risk-row" key={risk.id} onClick={() => onOpenRisk(risk)}>
                <span className="risk-main">
                  <span className="risk-title-line"><strong>{risk.title}</strong><Badge tone={risk.tone}>{risk.badge}</Badge></span>
                  <small>{risk.region} · {risk.description}</small>
                </span>
                <ChevronRight size={15} className="row-chevron" />
              </button>
            ))}
          </div>
          <button type="button" className="link-button risk-footer-link" onClick={onOpenBrief}>
            查看本周简报 <ArrowRight size={14} />
          </button>
        </aside>
      </div>

      <div className="overview-footer-strip">
        <div><span className="status-dot status-dot--amber" /> 当前结论均基于 2026-12-26 知识库快照，未经法务逐项确认。</div>
        <button type="button" className="link-button" onClick={onOpenBrief}>本周需要法务确认什么？ <ChevronRight size={14} /></button>
      </div>
    </>
  );
}

function ProductsTab({
  focusMarkets,
  onOpenMarkets,
}: {
  focusMarkets: string[];
  onOpenMarkets: () => void;
}) {
  const { toast } = useAppStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get('q') ?? '';
  const category = searchParams.get('category') ?? '全部大类';
  const [drawer, setDrawer] = useState<{ lineId: string; market: string } | null>(null);
  const [testListOpen, setTestListOpen] = useState(false);

  const updateParams = (patch: Record<string, string>) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(patch).forEach(([key, value]) => {
      if (!value) next.delete(key);
      else next.set(key, value);
    });
    setSearchParams(next);
  };

  const filtered = PRODUCT_LINES.filter((line) => {
    const q = query.trim().toLowerCase();
    const matchesQuery = !q || `${line.name} ${line.group} ${line.issue ?? ''}`.toLowerCase().includes(q);
    const matchesCategory = category === '全部大类' || line.group === category;
    return matchesQuery && matchesCategory;
  });
  const groups = PRODUCT_GROUP_ORDER.filter((group) => filtered.some((line) => line.group === group));
  const linesWithoutReport = PRODUCT_LINES.filter((line) => !line.hasTestReport);
  const csrfEscape = (value: string) => `"${value.replaceAll('"', '""')}"`;

  const downloadCsv = (filename: string, content: string) => {
    const blob = new Blob([`\uFEFF${content}`], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  };

  const exportCurrent = () => {
    const header = ['产品大类', '产品线', '待核对事项', ...focusMarkets.map(marketName)];
    const rows = filtered.map((line) => [
      line.group,
      line.name,
      line.issue ?? '',
      ...focusMarkets.map((code) => PL_STATUS_LABEL[statusForMarket(line, code)]),
    ]);
    downloadCsv(
      `product-lines-${new Date().toISOString().slice(0, 10)}.csv`,
      [header, ...rows].map((row) => row.map(csrfEscape).join(',')).join('\n'),
    );
    toast(`已导出 ${filtered.length} 条产品线`, 'success');
  };

  const exportTestList = () => {
    const header = ['产品大类', '产品线', '待核对事项', '建议检测项目'];
    const rows = linesWithoutReport.map((line) => [line.group, line.name, line.issue ?? '', '纤维含量；GB 18401 基本安全；目标市场专项']);
    downloadCsv('testing-checklist.csv', [header, ...rows].map((row) => row.map(csrfEscape).join(',')).join('\n'));
    toast('已导出送检清单', 'success');
  };

  return (
    <>
      <section className="panel products-panel">
        <div className="panel-head products-head">
          <div>
            <h2>产品线</h2>
            <p>按产品线维护资料完整度与重点市场状态。资料来自公开网页，待公司核对。</p>
          </div>
          <div className="page-head-tools">
            <button type="button" className="btn btn--ghost" onClick={() => setTestListOpen(true)}>
              <ClipboardList size={15} /> 送检清单
            </button>
            <button type="button" className="btn" onClick={exportCurrent}>
              <Download size={15} /> 导出当前视图
            </button>
          </div>
        </div>

        <div className="products-notice">
          <span className="status-dot status-dot--green" />
          {PRODUCT_LINES.length} 条产品线资料来自公开网页，待公司核对。缺少事实时系统会标为「资料不足」，不会直接判为合规。
          <button type="button" className="link-button" onClick={onOpenMarkets}>调整重点市场 <ChevronRight size={13} /></button>
        </div>

        <div className="product-filters">
          <label className="search-box">
            <Search size={16} />
            <input value={query} onChange={(event) => updateParams({ q: event.target.value })} placeholder="搜索产品线" aria-label="搜索产品线" />
          </label>
          <select className="select-input" value={category} onChange={(event) => updateParams({ category: event.target.value === '全部大类' ? '' : event.target.value })} aria-label="按产品大类筛选">
            <option>全部大类</option>
            {PRODUCT_GROUP_ORDER.map((group) => <option key={group}>{group}</option>)}
          </select>
          <span className="product-filter-count">{filtered.length} 条结果</span>
        </div>

        {filtered.length === 0 ? (
          <div className="empty-state empty-state--small">
            <div className="empty-state-icon"><Search size={22} /></div>
            <h2>没有找到匹配的产品线</h2>
            <p>换一个关键词，或者清除筛选条件。</p>
            <button type="button" className="btn" onClick={() => updateParams({ q: '', category: '' })}>清除筛选</button>
          </div>
        ) : (
          <div className="pl-table-wrap">
            <table className="pl-table">
              <thead>
                <tr>
                  <th>产品线</th>
                  {focusMarkets.map((code) => <th key={code}>{marketName(code)}</th>)}
                </tr>
              </thead>
              <tbody>
                {groups.map((group) => (
                  <FragmentGroup key={group} group={group}>
                    {filtered.filter((line) => line.group === group).map((line) => (
                      <tr key={line.id} className="pl-row">
                        <td>
                          <button type="button" className="pl-name-button" onClick={() => setDrawer({ lineId: line.id, market: focusMarkets[0] ?? 'CN' })}>
                            <strong>{line.name}</strong>
                            <small>{line.issue ?? '资料待补充'}</small>
                          </button>
                        </td>
                        {focusMarkets.map((code) => {
                          const status = statusForMarket(line, code);
                          return (
                            <td key={code}>
                              <button
                                type="button"
                                className={cx('pl-cell', `tone-${PL_STATUS_TONE[status]}`)}
                                onClick={() => setDrawer({ lineId: line.id, market: code })}
                                title={`${line.name} · ${marketName(code)}`}
                              >
                                <span>{statusIcon(status)} {PL_STATUS_LABEL[status]}</span>
                                <ChevronRight size={13} className="pl-cell-chevron" />
                              </button>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </FragmentGroup>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="table-footnote">共 {PRODUCT_LINES.length} 条产品线 · 当前显示 {filtered.length} 条 · 状态以最新知识库快照为准</div>
      </section>

      {drawer && (() => {
        const line = PRODUCT_LINES.find((item) => item.id === drawer.lineId);
        if (!line) return null;
        return (
          <ProductLineDrawer
            line={line}
            market={drawer.market}
            onClose={() => setDrawer(null)}
            onChangeMarket={(next) => setDrawer({ ...drawer, market: next })}
            focusMarkets={focusMarkets}
          />
        );
      })()}

      {testListOpen && (
        <Modal
          title="送检清单"
          eyebrow="TESTING CHECKLIST · 演示"
          description={`以下 ${linesWithoutReport.length} 条产品线尚未录入检测报告。清单按当前资料缺口生成，送检前请由质量负责人确认适用标准。`}
          onClose={() => setTestListOpen(false)}
          size="lg"
          footer={
            <div className="modal-actions modal-actions--between">
              <span className="modal-footnote">演示清单不替代实验室送检方案</span>
              <div className="modal-actions">
                <button type="button" className="btn btn--ghost" onClick={() => setTestListOpen(false)}>关闭</button>
                <button type="button" className="btn btn--primary" onClick={exportTestList}><Download size={15} /> 下载 CSV 清单</button>
              </div>
            </div>
          }
        >
          <div className="test-list">
            {linesWithoutReport.slice(0, 10).map((line) => (
              <div className="test-row" key={line.id}>
                <span className="test-index">{String(PRODUCT_LINES.indexOf(line) + 1).padStart(2, '0')}</span>
                <div><strong>{line.name}</strong><small>{line.group} · {line.issue ?? '资料待补充'}</small></div>
                <span className="test-method">纤维含量 · GB 18401 · 目标市场专项</span>
              </div>
            ))}
            {linesWithoutReport.length > 10 && <p className="test-more">还有 {linesWithoutReport.length - 10} 条产品线，下载 CSV 查看完整清单。</p>}
          </div>
        </Modal>
      )}
    </>
  );
}

function FragmentGroup({ group, children }: { group: string; children: React.ReactNode }) {
  return (
    <>
      <tr className="pl-group-row">
        <th colSpan={20} scope="colgroup">
          <strong>{group}</strong>
          <small>{PRODUCT_LINES.filter((line) => line.group === group).length} 条线</small>
        </th>
      </tr>
      {children}
    </>
  );
}

function ProductLineDrawer({
  line,
  market,
  onClose,
  onChangeMarket,
  focusMarkets,
}: {
  line: ProductLine;
  market: string;
  onClose: () => void;
  onChangeMarket: (market: string) => void;
  focusMarkets: string[];
}) {
  const { toast } = useAppStore();
  const status = statusForMarket(line, market);
  const summary =
    status === 'pending'
      ? '待补齐 · 缺法务 1、检测 4、标签 2、单证 1'
      : status === 'restricted'
        ? '受限 · 存在进入或销售限制，需先核对条件'
        : status === 'banned'
          ? '不可销售 · 前置条件未满足'
          : status === 'compliant'
            ? '合规 · 已有资料覆盖'
            : '资料不足 · 需补齐事实后判断';
  const legalItem =
    market === 'US'
      ? { title: 'UFLPA 供应链审查', note: '棉花产地涉及新疆；须核对供应链可追溯证据和进口商要求。' }
      : market === 'EU'
        ? { title: '供应链尽职调查与强迫劳动风险', note: '棉花产地和供应商信息不完整；公司称使用新疆棉，需补充证据。' }
        : market === 'CN'
          ? { title: '纤维含量标识与监督抽查', note: '主体 100% 棉，包边线为 95% 棉 / 5% 聚酯纤维；须核对标注与实测。' }
          : { title: '目标市场原文未核对', note: '当地技术要求尚未完成知识库核对，当前仅标记为资料不足。' };
  const tests = [
    ['甲醛、芳香胺、NPE 限值', '单种芳香胺最高值、甲醛、NPE、REACH 第 72 项其余物质'],
    ['色牢度与 pH', '耐水、耐汗渍、耐摩擦色牢度及 pH 值'],
    ['纤维含量', '主体面料与包边线的纤维名称与含量'],
    ['外观与内在质量', '按目标市场适用标准核对批次检验记录'],
  ];
  const labels = [
    ['环保宣称限制', '未识别到环保宣称，但需核对现有标签文案'],
    ['纤维成分标签', '主体与包边线成分须分别核对'],
  ];
  const docs = [
    ['一般产品安全与市场责任人', market === 'EU' ? '需指定欧盟责任人并保留技术文件' : market === 'US' ? '需确认进口商与儿童产品证书要求' : '需确认进口商与产品合规声明'],
  ];
  return (
    <Drawer title={`${marketName(market)} · ${line.name}`} eyebrow="产品线核对" onClose={onClose} width="md">
      <div className="line-drawer-top">
        <div className={cx('line-status-box', `tone-${PL_STATUS_TONE[status]}`)}>
          <div className="line-status-heading">
            <span>{statusIcon(status)} {PL_STATUS_LABEL[status]}</span>
            <Badge tone={PL_STATUS_TONE[status]}>{status === 'pending' ? '待补齐' : PL_STATUS_LABEL[status]}</Badge>
          </div>
          <p>{summary}</p>
        </div>
        <div className="drawer-market-tabs">
          {focusMarkets.map((code) => (
            <button type="button" key={code} className={code === market ? 'is-active' : ''} onClick={() => onChangeMarket(code)}>
              {marketName(code)}
            </button>
          ))}
        </div>
        <p className="drawer-hint">当前查看：<strong>{line.name}</strong> · {line.issue ?? '资料待补充'}</p>
      </div>

      <section className="drawer-section">
        <div className="drawer-section-head"><span>待法务判断</span><Badge tone="amber">1 项</Badge></div>
        <div className="legal-opinion-card">
          <strong>{legalItem.title}</strong>
          <p>{legalItem.note}</p>
          <button type="button" className="link-button" onClick={() => toast('已登记「待法务判断」意见：演示版仅记录在当前页面', 'info')}>
            登记法务意见 <ArrowRight size={13} />
          </button>
        </div>
      </section>

      <section className="drawer-section">
        <div className="drawer-section-head"><span>检测</span><Badge tone="amber">4 项</Badge></div>
        <ul className="drawer-list">
          {tests.map(([title, desc]) => (
            <li key={title}><span className="drawer-list-dot tone-amber">{statusIcon('pending')}</span><span><strong>{title}</strong><small>{desc}</small></span></li>
          ))}
        </ul>
      </section>

      <section className="drawer-section">
        <div className="drawer-section-head"><span>标签</span><Badge tone="amber">2 项</Badge></div>
        <ul className="drawer-list">
          {labels.map(([title, desc]) => (
            <li key={title}><span className="drawer-list-dot tone-amber">{statusIcon('pending')}</span><span><strong>{title}</strong><small>{desc}</small></span></li>
          ))}
        </ul>
      </section>

      <section className="drawer-section">
        <div className="drawer-section-head"><span>单证</span><Badge tone="amber">1 项</Badge></div>
        <ul className="drawer-list">
          {docs.map(([title, desc]) => (
            <li key={title}><span className="drawer-list-dot tone-amber">{statusIcon('pending')}</span><span><strong>{title}</strong><small>{desc}</small></span></li>
          ))}
        </ul>
      </section>

      <details className="drawer-more">
        <summary>尚未生效 3 项 <ChevronDown size={14} /></summary>
        <ul>
          <li><Link to="/regulations/au-trade-desc-2026">澳大利亚进口贸易描述条例 2026 <span>2027-03-31</span></Link></li>
          <li><Link to="/regulations/eu-ecodesign-textiles">欧盟服装生态设计要求 <span>2027-03-09</span></Link></li>
          <li><Link to="/regulations/eu-forced-labour-2024">欧盟禁止强迫劳动产品条例 <span>2027-12-14</span></Link></li>
        </ul>
      </details>

      <div className="drawer-callout">
        <Info size={14} />
        <span>本页状态按已登记要求判断，未经法务确认。资料不足不等同于合规，也不能作为出货依据。</span>
      </div>

      <div className="drawer-bottom-actions">
        <Link className="btn btn--primary" to={`/workbench/JLY-TW-001?space=${market.toLowerCase()}&tab=assessment`} onClick={onClose}>
          去工作台处理 <ArrowRight size={14} />
        </Link>
        <Link className="btn" to={`/regulations?market=${market}`} onClick={onClose}>
          <BookOpen size={14} /> 查看相关法规
        </Link>
      </div>
    </Drawer>
  );
}

function ChangesTab({
  focusMarkets,
  scheduledActions,
  ignoredChanges,
  onOpenSchedule,
  onIgnore,
  onRestore,
}: {
  focusMarkets: string[];
  scheduledActions: { changeId: string; owner: string; due: string; note: string }[];
  ignoredChanges: string[];
  onOpenSchedule: (change: RegChange) => void;
  onIgnore: (change: RegChange) => void;
  onRestore: (change: RegChange) => void;
}) {
  const [marketFilter, setMarketFilter] = useState('ALL');
  const [relevanceFilter, setRelevanceFilter] = useState<'related' | '有关' | '可能有关' | 'ignored'>('related');
  const [expanded, setExpanded] = useState<string[]>(() => REG_CHANGES.slice(0, 2).map((item) => item.id));
  const allChanges = useMemo(
    () => [...REG_CHANGES, ...IRRELEVANT_CHANGES].sort((a, b) => b.date.localeCompare(a.date)),
    [],
  );
  const ignoredSet = useMemo(() => new Set(ignoredChanges), [ignoredChanges]);
  const markets = useMemo(() => [...new Set(allChanges.map((item) => item.marketCode))], [allChanges]);

  const visible = allChanges.filter((change) => {
    const marketMatches = marketFilter === 'ALL' || change.marketCode === marketFilter;
    if (!marketMatches) return false;
    if (relevanceFilter === 'ignored') return ignoredSet.has(change.id);
    if (ignoredSet.has(change.id)) return false;
    if (relevanceFilter === 'related') return change.relevance !== '无关';
    return change.relevance === relevanceFilter;
  });
  const irrelevantVisible = IRRELEVANT_CHANGES.filter(
    (change) => (marketFilter === 'ALL' || change.marketCode === marketFilter) && !ignoredSet.has(change.id),
  );

  const toggle = (id: string) => {
    setExpanded((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
  };

  return (
    <div className="changes-layout">
      <section className="changes-main">
        <div className="changes-toolbar">
          <div>
            <h2>近 90 天变化 <span>{visible.length} 条</span></h2>
            <p>监控重点是法规更新、抽查通报与即将生效的要求。</p>
          </div>
          <div className="changes-filters">
            <div className="segmented-filter segmented-filter--light" role="group" aria-label="相关性筛选">
              {([
                ['related', '相关'],
                ['有关', '有关'],
                ['可能有关', '可能有关'],
                ['ignored', '已忽略'],
              ] as const).map(([value, label]) => (
                <button type="button" key={value} className={relevanceFilter === value ? 'is-active' : ''} onClick={() => setRelevanceFilter(value)}>
                  {label}
                </button>
              ))}
            </div>
            <select className="select-input select-input--small" value={marketFilter} onChange={(event) => setMarketFilter(event.target.value)} aria-label="按市场筛选法规变化">
              <option value="ALL">全部市场</option>
              {markets.map((code) => <option key={code} value={code}>{marketName(code)}</option>)}
            </select>
          </div>
        </div>

        {visible.length === 0 ? (
          <div className="empty-state empty-state--small panel">
            <div className="empty-state-icon"><FileText size={22} /></div>
            <h2>暂无符合条件的变化</h2>
            <p>调整筛选条件，或查看已忽略和判断为无关的条目。</p>
          </div>
        ) : (
          <div className="change-list">
            {visible.map((change) => {
              const isExpanded = expanded.includes(change.id);
              const ignored = ignoredSet.has(change.id);
              const scheduled = scheduledActions.find((item) => item.changeId === change.id);
              return (
                <article className={cx('change-card', ignored && 'is-ignored')} key={change.id}>
                  <div className="change-head">
                    <div className="change-title-wrap">
                      <span className={cx('change-bullet', `tone-${RELEVANCE_TONE[change.relevance]}`)} />
                      <div className="change-title-copy">
                        <div className="change-title-line">
                          <h3>{change.title}</h3>
                          <Badge tone={RELEVANCE_TONE[change.relevance]}>{change.relevance}</Badge>
                          {scheduled && <Badge tone="blue" dot>已安排 · {scheduled.owner}</Badge>}
                        </div>
                        <div className="change-meta">
                          <span>{change.market}</span><span>{change.date}</span><span>{change.source}</span>
                        </div>
                      </div>
                    </div>
                    <div className="change-actions">
                      {ignored ? (
                        <button type="button" className="btn btn--ghost btn--sm" onClick={() => onRestore(change)}>恢复跟踪</button>
                      ) : (
                        <>
                          <button type="button" className="btn btn--sm" onClick={() => onOpenSchedule(change)}>{scheduled ? '调整安排' : '安排处理'}</button>
                          {change.relevance !== '无关' && <button type="button" className="btn btn--ghost btn--sm" onClick={() => onIgnore(change)}>忽略</button>}
                        </>
                      )}
                    </div>
                  </div>

                  <p className="change-summary">{change.summary}</p>
                  {!ignored && change.relevance !== '无关' && (
                    <button type="button" className="change-expand" onClick={() => toggle(change.id)} aria-expanded={isExpanded}>
                      {isExpanded ? '收起详情' : '展开行动建议'} <ChevronDown size={14} className={isExpanded ? 'rotate-180' : ''} />
                    </button>
                  )}

                  {isExpanded && !ignored && change.relevance !== '无关' && (
                    <div className="change-details">
                      <div className="change-detail-grid">
                        <div><span className="eyebrow">变化</span><p>{change.change}</p></div>
                        <div><span className="eyebrow">阶段</span><p>{change.stage}</p></div>
                        <div><span className="eyebrow">影响产品</span><p>{change.affected}</p></div>
                        <div><span className="eyebrow">日期</span><p>{change.date}</p></div>
                      </div>
                      <div className="advice-box">
                        <span className="eyebrow">{change.actionTitle}</span>
                        <ol>{change.actions.map((action) => <li key={action}>{action}</li>)}</ol>
                      </div>
                      <p className="change-confirm">待查明：{change.toConfirm}</p>
                      <div className="change-source-row">
                        {change.lawId ? (
                          <Link className="link-button" to={`/regulations/${change.lawId}`}><BookOpen size={14} /> 查看原文 · {change.source}</Link>
                        ) : (
                          <span><BookOpen size={14} /> {change.source}</span>
                        )}
                        {scheduled && (
                          <span className="scheduled-note"><CalendarClock size={14} /> {scheduled.due} 前完成{scheduled.note ? ` · ${scheduled.note}` : ''}</span>
                        )}
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}

        {relevanceFilter !== 'ignored' && irrelevantVisible.length > 0 && (
          <details className="irrelevant-panel">
            <summary>判断为无关 {irrelevantVisible.length} 条 <ChevronDown size={14} /></summary>
            <div className="irrelevant-list">
              {irrelevantVisible.map((change) => (
                <div className="irrelevant-row" key={change.id}>
                  <span className="change-bullet tone-gray" />
                  <div><strong>{change.title}</strong><small>{change.market} · {change.date} · {change.summary}</small></div>
                  {change.lawId && <Link to={`/regulations/${change.lawId}`} className="link-button">查看 <ChevronRight size={13} /></Link>}
                </div>
              ))}
            </div>
          </details>
        )}
      </section>

      <aside className="panel deadlines-panel">
        <div className="deadlines-head">
          <div><CalendarClock size={17} /><h2>临近日期</h2></div>
          <span>{UPCOMING_DATES.length} 项</span>
        </div>
        <div className="deadline-list">
          {UPCOMING_DATES.map((item) => {
            const days = daysUntil(item.date);
            const tone = days <= 7 ? 'red' : days <= 30 ? 'amber' : days <= 90 ? 'green' : 'gray';
            const content = (
              <>
                <div className="deadline-date">{formatDateNumeric(item.date)}</div>
                <div className="deadline-copy">
                  <strong>{item.title}</strong>
                  <small>{item.market} · {item.stage}</small>
                </div>
                <span className={cx('deadline-count', `tone-${tone}`)}>{countdownLabel(item.date)}</span>
              </>
            );
            return item.lawId ? (
              <Link className="deadline-row" key={item.id} to={`/regulations/${item.lawId}`}>{content}</Link>
            ) : (
              <div className="deadline-row" key={item.id}>{content}</div>
            );
          })}
        </div>
        <p className="deadline-footnote">日期均以数据快照 2026-12-27 为基准计算，实际适用日期以官方原文为准。</p>
      </aside>
    </div>
  );
}

function FocusMarketModal({
  current,
  onClose,
  onSave,
}: {
  current: string[];
  onClose: () => void;
  onSave: (next: string[]) => void;
}) {
  const [draft, setDraft] = useState<string[]>([...current]);
  const [error, setError] = useState('');
  const toggle = (code: string) => {
    setError('');
    setDraft((items) => (items.includes(code) ? items.filter((item) => item !== code) : [...items, code]));
  };
  const toggleGroup = (codes: string[]) => {
    const all = codes.every((code) => draft.includes(code));
    setDraft((items) => (all ? items.filter((item) => !codes.includes(item)) : [...new Set([...items, ...codes])]));
  };
  return (
    <Modal
      title="选择重点市场"
      eyebrow="FOCUS MARKETS"
      description="选联盟会包含所有成员国；选单个成员国会带上联盟法规。保存后，概览指标、市场准入矩阵和地图会同步更新。"
      onClose={onClose}
      size="xl"
      footer={
        <div className="modal-actions modal-actions--between">
          <span className="modal-footnote">已选 {draft.length} 个市场{draft.length === 0 ? ' · 至少选择 1 个' : ''}{error && ` · ${error}`}</span>
          <div className="modal-actions">
            <button type="button" className="btn btn--ghost" onClick={onClose}>取消</button>
            <button
              type="button"
              className="btn btn--primary"
              disabled={draft.length === 0}
              onClick={() => {
                if (draft.length === 0) { setError('请至少选择一个市场'); return; }
                onSave(draft);
              }}
            >
              保存
            </button>
          </div>
        </div>
      }
    >
      <div className="focus-market-note">
        <Info size={15} />
        <span>默认关注中国、美国、欧盟、越南、哈萨克斯坦。也可以把澳大利亚、马来西亚或其他出口市场加入监控。</span>
      </div>
      <div className="focus-market-grid">
        {MARKET_GROUPS.map((group) => {
          const all = group.codes.every((code) => draft.includes(code));
          const some = group.codes.some((code) => draft.includes(code));
          return (
            <section className="market-group" key={group.title}>
              <div className="market-group-head">
                <span className="market-group-title">{group.title}</span>
                {group.selectAll && (
                  <button
                    type="button"
                    className={cx('group-all-button', all && 'is-active', some && !all && 'is-mixed')}
                    role="checkbox"
                    aria-checked={all ? true : some ? 'mixed' : false}
                    aria-label={`全选${group.title}`}
                    onClick={() => toggleGroup(group.codes)}
                  >
                    <span className="group-check">{all ? '✓' : some ? '−' : ''}</span>
                    全选
                  </button>
                )}
              </div>
              <div className="market-group-options">
                {group.codes.map((code) => (
                  <label className="market-option" key={code}>
                    <input type="checkbox" checked={draft.includes(code)} onChange={() => toggle(code)} />
                    <span>{marketName(code)}</span>
                  </label>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </Modal>
  );
}

function BriefModal({
  onClose,
  onGo,
  onOpenFocus,
}: {
  onClose: () => void;
  onGo: (tab: MonitorTab) => void;
  onOpenFocus: () => void;
}) {
  const { focusMarkets } = useAppStore();
  const restrictedUs = PRODUCT_LINES.filter((line) => ['restricted', 'banned'].includes(statusForMarket(line, 'US'))).length;
  const topRisks = RISK_ITEMS.slice(0, 4);
  const topDates = UPCOMING_DATES.slice(0, 5);
  return (
    <Modal
      title="本周简报"
      eyebrow="WEEKLY BRIEF · 2026-12-21 — 12-27"
      description="这是基于当前知识库快照生成的演示简报，供合规团队周会前快速浏览。"
      onClose={onClose}
      size="lg"
      footer={
        <div className="modal-actions modal-actions--between">
          <button type="button" className="link-button" onClick={onOpenFocus}>调整重点市场 <Globe2 size={14} /></button>
          <div className="modal-actions">
            <button type="button" className="btn btn--ghost" onClick={onClose}>关闭</button>
            <button type="button" className="btn btn--primary" onClick={() => onGo('regulations')}>查看法规变化 <ArrowRight size={14} /></button>
          </div>
        </div>
      }
    >
      <div className="brief-summary">
        <div><span>重点市场</span><strong>{focusMarkets.length}</strong><small>{focusMarkets.map(marketName).join('、')}</small></div>
        <div><span>市场确认合规</span><strong>0</strong><small>待法务逐项确认</small></div>
        <div><span>美国受限或不可销售</span><strong>{restrictedUs}/{PRODUCT_LINES.length}</strong><small>需优先处理</small></div>
        <div><span>90 天内法规变化</span><strong>{REG_CHANGES.length}</strong><small>其中 2 条与重点市场直接相关</small></div>
      </div>
      <div className="brief-section">
        <div className="brief-section-head"><span className="eyebrow">本周需要关注</span><Badge tone="amber">7 项待决定</Badge></div>
        <div className="brief-list">
          {topRisks.map((risk) => (
            <div key={risk.id} className="brief-risk"><Badge tone={risk.tone}>{risk.badge}</Badge><span><strong>{risk.title}</strong><small>{risk.description}</small></span></div>
          ))}
        </div>
      </div>
      <div className="brief-section">
        <div className="brief-section-head"><span className="eyebrow">接下来 30 天</span><button type="button" className="link-button" onClick={() => onGo('regulations')}>全部日期 <ChevronRight size={13} /></button></div>
        <div className="brief-dates">
          {topDates.map((item) => (
            <div key={item.id}><span>{formatDateNumeric(item.date)}</span><strong>{item.title}</strong><small>{item.market} · {item.stage}</small></div>
          ))}
        </div>
      </div>
      <div className="brief-note"><Info size={15} /><span>0/36 条法规已由法务确认；产品线资料来自公开网页，尚待公司核对。请以工作台最新评估与官方原文为准。</span></div>
    </Modal>
  );
}

function SourcesModal({ onClose }: { onClose: () => void }) {
  const sources = [
    { name: '国家标准全文公开系统', status: '监控中断', tone: 'red', time: '最近成功抓取 2026-12-25 21:00' },
    { name: '日本消费者厅', status: '监控中断', tone: 'red', time: '最近成功抓取 2026-12-23 09:00' },
    { name: '澳大利亚联邦法规汇编', status: '正常', tone: 'green', time: '最近同步 2026-12-26 06:30' },
    { name: '马来西亚法令汇编', status: '正常', tone: 'green', time: '最近同步 2026-12-26 06:20' },
    { name: '美国联邦公报', status: '正常', tone: 'green', time: '最近同步 2026-12-26 06:10' },
    { name: '欧盟 EUR-Lex', status: '正常', tone: 'green', time: '最近同步 2026-12-26 06:00' },
  ];
  return (
    <Modal title="信源状态" eyebrow="DATA SOURCES · 演示" description="信源状态为演示快照。中断信源的内容不会在本周新增，需要人工复核。" onClose={onClose} size="md">
      <div className="source-list">
        {sources.map((source) => (
          <div key={source.name} className="source-row">
            <span className={cx('status-dot', `status-dot--${source.tone}`)} />
            <div><strong>{source.name}</strong><small>{source.time}</small></div>
            <Badge tone={source.tone as Tone}>{source.status}</Badge>
          </div>
        ))}
      </div>
      <div className="brief-note"><Info size={15} /><span>监控中断会影响覆盖完整性。任何结论都应结合最新官方原文确认，不能仅凭本页判断出货。</span></div>
    </Modal>
  );
}

function RiskModal({ risk, onClose }: { risk: RiskItem; onClose: () => void }) {
  const law = risk.lawId ? regulationById(risk.lawId) : undefined;
  return (
    <Modal
      title={risk.title}
      eyebrow={`RISK ITEM · ${risk.region}`}
      onClose={onClose}
      size="md"
      footer={
        <div className="modal-actions modal-actions--between">
          <span className="modal-footnote">建议负责人：{risk.owner}</span>
          <div className="modal-actions">
            <button type="button" className="btn btn--ghost" onClick={onClose}>关闭</button>
            {law && <Link className="btn btn--primary" to={`/regulations/${law.id}`} onClick={onClose}>查看相关法规 <ArrowRight size={14} /></Link>}
          </div>
        </div>
      }
    >
      <div className="risk-modal-top">
        <Badge tone={risk.tone}>{risk.badge}</Badge>
        <span>{risk.deadline}</span>
        <span>{risk.region}</span>
      </div>
      <div className={cx('risk-modal-banner', `tone-${risk.tone}`)}>
        <TriangleAlert size={18} />
        <p>{risk.description}</p>
      </div>
      {law && (
        <div className="risk-law-preview">
          <div className="eyebrow">依据法规</div>
          <Link to={`/regulations/${law.id}`} onClick={onClose}><strong>{law.title}</strong><ChevronRight size={14} /></Link>
          <p>{law.summary}</p>
        </div>
      )}
      <div className="risk-suggestion">
        <div className="eyebrow">建议下一步</div>
        <p>请由{risk.owner}确认相关事实，回到「全球合规监控 → 产品线」核对影响的 SKU，并在工作台完成评估或补充材料。</p>
        <Link className="link-button" to="/workbench" onClick={onClose}>打开工作台 <ArrowRight size={14} /></Link>
      </div>
    </Modal>
  );
}

function ScheduleActionModal({
  change,
  initial,
  onClose,
  onSave,
}: {
  change: RegChange;
  initial?: { owner: string; due: string; note: string };
  onClose: () => void;
  onSave: (owner: string, due: string, note: string) => void;
}) {
  const [owner, setOwner] = useState(initial?.owner ?? 'SophiaZ');
  const [due, setDue] = useState(initial?.due ?? '2027-01-10');
  const [note, setNote] = useState(initial?.note ?? '');
  const [error, setError] = useState('');
  return (
    <Modal
      title={`安排处理：${change.title}`}
      eyebrow="FOLLOW-UP ACTION"
      description="把这条法规变化转成一项内部待办，安排负责人和完成期限。"
      onClose={onClose}
      size="md"
      footer={
        <div className="modal-actions modal-actions--between">
          <span className="modal-footnote">安排会保存在当前浏览器</span>
          <div className="modal-actions">
            <button type="button" className="btn btn--ghost" onClick={onClose}>取消</button>
            <button
              type="button"
              className="btn btn--green"
              onClick={() => {
                if (!owner.trim()) { setError('请填写负责人'); return; }
                if (!due) { setError('请选择完成期限'); return; }
                onSave(owner.trim(), due, note.trim());
              }}
            >
              确认
            </button>
          </div>
        </div>
      }
    >
      <div className="schedule-context">
        <Badge tone={RELEVANCE_TONE[change.relevance]}>{change.relevance}</Badge>
        <span>{change.market} · {change.date}</span>
        <p>{change.summary}</p>
      </div>
      <div className="form-grid form-grid--two">
        <Field label="负责人" required>
          <input className="text-input" value={owner} onChange={(event) => setOwner(event.target.value)} placeholder="例如：SophiaZ" autoFocus />
        </Field>
        <Field label="期限" required>
          <input className="text-input" type="date" value={due} onChange={(event) => setDue(event.target.value)} />
        </Field>
      </div>
      <Field label="要求（可选）">
        <textarea className="text-area text-area--small" rows={3} value={note} onChange={(event) => setNote(event.target.value)} placeholder="补充需要确认的问题、资料或输出物" />
      </Field>
      {error && <p className="form-error">{error}</p>}
    </Modal>
  );
}

function MarketDetailDrawer({
  code,
  onClose,
  onGoProducts,
  focusMarkets,
  setFocusMarkets,
  toast,
}: {
  code: string;
  onClose: () => void;
  onGoProducts: () => void;
  focusMarkets: string[];
  setFocusMarkets: (value: string[]) => void;
  toast: (message: string, tone?: 'success' | 'info' | 'warn') => void;
}) {
  const info = MARKET_INFO[code];
  if (!info) return null;
  const inFocus = focusMarkets.includes(code);
  const lines = PRODUCT_LINES.map((line) => ({ line, status: statusForMarket(line, code) }));
  const restricted = lines.filter((item) => item.status === 'restricted' || item.status === 'banned').length;
  const groups = PRODUCT_GROUP_ORDER.map((group) => {
    const groupLines = PRODUCT_LINES.filter((line) => line.group === group);
    return {
      group,
      count: groupLines.length,
      status: aggregateLineStatus(groupLines.map((line) => statusForMarket(line, code))),
    };
  });
  return (
    <Drawer title={info.name} eyebrow="市场画像 · MARKET PROFILE" onClose={onClose} width="sm">
      <div className={cx('market-hero-strip', inFocus ? 'is-focus' : '')}>
        <span className="market-flag market-flag--large">{code}</span>
        <div><strong>{inFocus ? '已纳入重点市场' : '尚未纳入重点市场'}</strong><small>{info.region} · 数据快照 2026-12-26</small></div>
      </div>
      <div className="market-detail-stats">
        <div><strong>{restricted}</strong><span>条线受限或不可销售</span></div>
        <div><strong>{lines.filter((item) => item.status === 'insufficient').length}</strong><span>条线资料不足</span></div>
        <div><strong>{lines.filter((item) => item.status === 'pending').length}</strong><span>条线待补齐</span></div>
      </div>
      <div className="drawer-section">
        <div className="drawer-section-head"><span>按产品大类</span><small>{PRODUCT_GROUP_ORDER.length} 类</small></div>
        <div className="market-group-list">
          {groups.map((group) => (
            <div key={group.group} className="market-group-row">
              <span><strong>{group.group}</strong><small>{group.count} 条线</small></span>
              <Badge tone={PL_STATUS_TONE[group.status]}>{PL_STATUS_LABEL[group.status]}</Badge>
            </div>
          ))}
        </div>
      </div>
      <div className="drawer-callout">
        <Info size={14} />
        <span>该市场暂无用于判断的完整资料时，系统会统一标为「资料不足」，而不是合规。</span>
      </div>
      <div className="drawer-bottom-actions">
        <button type="button" className="btn btn--primary" onClick={onGoProducts}>查看产品线明细 <ArrowRight size={14} /></button>
        <button
          type="button"
          className="btn"
          onClick={() => {
            if (inFocus) {
              if (focusMarkets.length <= 1) { toast('至少保留一个重点市场', 'warn'); return; }
              setFocusMarkets(focusMarkets.filter((item) => item !== code));
              toast(`已将${info.name}移出重点市场`, 'info');
            } else {
              setFocusMarkets([...focusMarkets, code]);
              toast(`已将${info.name}加入重点市场`, 'success');
            }
          }}
        >
          {inFocus ? '移出重点市场' : '加入重点市场'}
        </button>
      </div>
    </Drawer>
  );
}
