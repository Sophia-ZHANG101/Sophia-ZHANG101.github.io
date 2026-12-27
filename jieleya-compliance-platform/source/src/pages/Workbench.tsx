import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronRight, Plus, Search } from 'lucide-react';
import { useAppStore } from '../store/AppStore';
import { marketName } from '../data/markets';
import { ProductIllustration } from '../components/ProductIllustration';
import { Badge, Field, Modal, cx } from '../components/Ui';
import { formatDateCN } from '../utils';
import type { IllustrationVariant, Tone } from '../types';

const STATUS_TONE: Record<string, Tone> = {
  存在待补资料: 'red',
  待补资料: 'amber',
  尚未评估: 'gray',
};

const CATEGORIES = ['毛巾', '浴巾', '方巾', '儿童毛巾', '儿童浴巾', '礼盒组合', '一次性洗脸巾', '一次性擦脚巾'];

export default function WorkbenchPage() {
  const { skus, addSku, toast } = useAppStore();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState({
    name: '',
    category: '毛巾',
    fiber: '100% 棉',
    weight: '500 GSM',
    size: '70 × 140 cm',
    color: '云柔白',
    usage: '日常洗浴、面部清洁',
    description: '',
    markets: 'AU,MY',
  });
  const [error, setError] = useState('');

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return skus;
    return skus.filter((sku) =>
      [sku.name, sku.id, sku.category, sku.fiber, ...sku.markets.map(marketName)].join(' ').toLowerCase().includes(needle),
    );
  }, [query, skus]);

  const create = () => {
    if (!form.name.trim()) {
      setError('请先填写产品名称');
      return;
    }
    if (!form.category.trim()) {
      setError('请填写产品品类');
      return;
    }
    const sku = addSku({
      name: form.name,
      category: form.category,
      fiber: form.fiber,
      weight: form.weight,
      size: form.size,
      color: form.color,
      usage: form.usage,
      description: form.description,
      markets: form.markets.split(',').filter(Boolean),
    });
    setAddOpen(false);
    setError('');
    setForm({
      name: '',
      category: '毛巾',
      fiber: '100% 棉',
      weight: '500 GSM',
      size: '70 × 140 cm',
      color: '云柔白',
      usage: '日常洗浴、面部清洁',
      description: '',
      markets: 'AU,MY',
    });
    toast(`已创建 ${sku.name}，可继续补充 SKU 资料`, 'success');
    navigate(`/workbench/${sku.id}?space=au&tab=sku`);
  };

  return (
    <div className="page workbench-page">
      <header className="page-head">
        <div>
          <h1>工作台</h1>
          <p>每个 SKU 一份独立档案：先整理规格与 BOM，再按法域做周度评估和文件起草。</p>
        </div>
        <div className="page-head-tools">
          <label className="search-box">
            <Search size={17} />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="搜索产品"
              aria-label="搜索产品"
            />
          </label>
          <button type="button" className="btn btn--primary" onClick={() => setAddOpen(true)}>
            <Plus size={16} /> 添加产品
          </button>
        </div>
      </header>

      <div className="workbench-summary-row">
        <span className="muted">{filtered.length} 个 SKU</span>
        <span className="muted">所有更新与草稿均保存在当前浏览器</span>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon"><Search size={24} /></div>
          <h2>没有找到匹配的 SKU</h2>
          <p>换一个关键词，或者清除搜索条件。</p>
          <button type="button" className="btn" onClick={() => setQuery('')}>清除搜索</button>
        </div>
      ) : (
        <div className="sku-grid">
          {filtered.map((sku) => (
            <Link key={sku.id} to={`/workbench/${sku.id}`} className="sku-card">
              <ProductIllustration variant={sku.illustration} className="sku-art" />
              <div className="sku-copy">
                <div className="sku-card-top">
                  <h2>{sku.name}</h2>
                  <Badge tone={STATUS_TONE[sku.status]} dot>{sku.status}</Badge>
                </div>
                <p className="sku-identity">{sku.id} · {sku.category}</p>
                <p className="sku-markets">{sku.markets.map(marketName).join('、')}</p>
                <p className="sku-updated">更新于 {formatDateCN(sku.updatedAt)}</p>
              </div>
              <ChevronRight size={17} className="sku-chevron" />
            </Link>
          ))}
        </div>
      )}

      {addOpen && (
        <Modal
          title="添加产品"
          eyebrow="NEW SKU"
          description="先建立一份 SKU 独立档案。创建后可在详情页补充 BOM、检测报告与相关文件，状态为「尚未评估」。"
          onClose={() => {
            setAddOpen(false);
            setError('');
          }}
          size="lg"
          footer={
            <div className="modal-actions modal-actions--between">
              <span className="modal-footnote">SKU 编号会自动生成</span>
              <div className="modal-actions">
                <button type="button" className="btn btn--ghost" onClick={() => setAddOpen(false)}>取消</button>
                <button type="button" className="btn btn--primary" onClick={create}>
                  <Plus size={15} /> 创建产品
                </button>
              </div>
            </div>
          }
        >
          <div className="form-grid">
            <Field label="产品名称" required>
              <input
                className="text-input"
                value={form.name}
                autoFocus
                placeholder="例如：云柔纯棉酒店毛巾"
                onChange={(event) => setForm({ ...form, name: event.target.value })}
              />
            </Field>
            <Field label="产品品类" required>
              <input
                className="text-input"
                value={form.category}
                list="category-suggestions"
                onChange={(event) => setForm({ ...form, category: event.target.value })}
              />
              <datalist id="category-suggestions">
                {CATEGORIES.map((category) => <option value={category} key={category} />)}
              </datalist>
            </Field>
            <Field label="纤维成分">
              <input className="text-input" value={form.fiber} onChange={(event) => setForm({ ...form, fiber: event.target.value })} />
            </Field>
            <Field label="克重">
              <input className="text-input" value={form.weight} onChange={(event) => setForm({ ...form, weight: event.target.value })} />
            </Field>
            <Field label="规格尺寸">
              <input className="text-input" value={form.size} onChange={(event) => setForm({ ...form, size: event.target.value })} />
            </Field>
            <Field label="颜色">
              <input className="text-input" value={form.color} onChange={(event) => setForm({ ...form, color: event.target.value })} />
            </Field>
            <Field label="用途">
              <input className="text-input" value={form.usage} onChange={(event) => setForm({ ...form, usage: event.target.value })} />
            </Field>
            <Field label="拟出口法域">
              <div className="checkbox-group">
                <label className="checkbox-pill">
                  <input
                    type="checkbox"
                    checked={form.markets.includes('AU')}
                    onChange={(event) => {
                      const set = new Set(form.markets.split(',').filter(Boolean));
                      if (event.target.checked) set.add('AU'); else set.delete('AU');
                      setForm({ ...form, markets: [...set].join(',') });
                    }}
                  />
                  澳大利亚
                </label>
                <label className="checkbox-pill">
                  <input
                    type="checkbox"
                    checked={form.markets.includes('MY')}
                    onChange={(event) => {
                      const set = new Set(form.markets.split(',').filter(Boolean));
                      if (event.target.checked) set.add('MY'); else set.delete('MY');
                      setForm({ ...form, markets: [...set].join(',') });
                    }}
                  />
                  马来西亚
                </label>
              </div>
            </Field>
            <Field label="产品说明" hint="一句话描述原料、销售渠道或主要用途">
              <textarea
                className="text-area text-area--small"
                rows={3}
                value={form.description}
                placeholder="例如：以新疆长绒棉为原料的素色毛圈毛巾，面向澳大利亚与马来西亚零售渠道。"
                onChange={(event) => setForm({ ...form, description: event.target.value })}
              />
            </Field>
          </div>
          {error && <p className="form-error">{error}</p>}
        </Modal>
      )}
    </div>
  );
}
