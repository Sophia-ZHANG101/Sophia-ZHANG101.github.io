import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  BookOpen,
  Globe2,
  Home,
  LayoutGrid,
  Moon,
  RotateCcw,
  Settings,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import { useAppStore } from '../store/AppStore';
import { Modal } from './Ui';

const NAV = [
  { label: '首页', to: '/', icon: Home },
  { label: '工作台', to: '/workbench', icon: LayoutGrid },
  { label: '全球合规监控', to: '/monitor', icon: Globe2 },
  { label: '全球法规查询', to: '/regulations', icon: BookOpen },
];

export default function Sidebar() {
  const location = useLocation();
  const { theme, setTheme, resetDemo } = useAppStore();
  const [settingsOpen, setSettingsOpen] = useState(false);

  const isActive = (to: string) =>
    to === '/' ? location.pathname === '/' : location.pathname === to || location.pathname.startsWith(`${to}/`);

  return (
    <aside className="sidebar">
      <Link to="/" className="brand" aria-label="洁丽雅出海合规平台首页">
        <span className="brand-mark" aria-hidden="true">
          <svg viewBox="0 0 32 32" role="presentation">
            <g transform="translate(16 16)">
              <ellipse rx="6.3" ry="10.4" fill="#f17c9a" />
              <ellipse rx="6.3" ry="10.4" fill="#f79cb1" transform="rotate(90)" />
              <ellipse rx="6.3" ry="10.4" fill="#f9b4c3" transform="rotate(45)" />
              <ellipse rx="6.3" ry="10.4" fill="#f28aa4" transform="rotate(135)" />
              <circle r="4.3" fill="#fffaf7" />
              <circle r="1.4" fill="#f7c3cf" />
            </g>
          </svg>
        </span>
        <span className="brand-copy">
          <strong>洁丽雅</strong>
          <span>出海合规平台</span>
        </span>
      </Link>

      <nav className="side-nav" aria-label="主导航">
        {NAV.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              className={`side-nav-item ${isActive(item.to) ? 'is-active' : ''}`}
              aria-current={isActive(item.to) ? 'page' : undefined}
            >
              <Icon size={17} strokeWidth={1.8} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="side-spacer" />

      <div className="theme-switch" role="group" aria-label="界面主题">
        <button
          type="button"
          className={theme === 'light' ? 'is-active' : ''}
          onClick={() => setTheme('light')}
          aria-pressed={theme === 'light'}
        >
          <Sun size={15} /> 浅色
        </button>
        <button
          type="button"
          className={theme === 'dark' ? 'is-active' : ''}
          onClick={() => setTheme('dark')}
          aria-pressed={theme === 'dark'}
        >
          <Moon size={15} /> 深色
        </button>
      </div>

      <div className="profile-row">
        <span className="avatar avatar--profile">S</span>
        <div className="profile-copy">
          <strong>SophiaZ</strong>
          <span>合规负责人</span>
        </div>
        <button type="button" className="icon-button icon-button--small" aria-label="演示设置" onClick={() => setSettingsOpen(true)}>
          <Settings size={16} />
        </button>
      </div>

      {settingsOpen && (
        <Modal
          title="演示设置"
          eyebrow="DEMO SETTINGS"
          description="这是一个可交互的本地演示。所有内容仅保存在当前浏览器，不会发送到外部服务。"
          onClose={() => setSettingsOpen(false)}
          size="md"
          footer={
            <div className="modal-actions modal-actions--between">
              <button type="button" className="btn btn--ghost" onClick={() => setSettingsOpen(false)}>
                关闭
              </button>
              <button
                type="button"
                className="btn btn--danger"
                onClick={() => {
                  resetDemo();
                  setSettingsOpen(false);
                }}
              >
                <RotateCcw size={15} /> 重置演示数据
              </button>
            </div>
          }
        >
          <div className="settings-intro">
            <span className="settings-icon">
              <ShieldCheck size={20} />
            </span>
            <div>
              <strong>本地演示环境</strong>
              <p>产品、任务、评估与法规均为演示样例数据，不构成法律意见，也不能替代法务确认或正式报关资料。</p>
            </div>
          </div>
          <div className="settings-list">
            <div>
              <span>数据保存</span>
              <strong>浏览器 localStorage</strong>
            </div>
            <div>
              <span>演示用户</span>
              <strong>SophiaZ · 合规负责人</strong>
            </div>
            <div>
              <span>知识库快照</span>
              <strong>2026-12-26</strong>
            </div>
            <div>
              <span>界面字体</span>
              <strong>MiSans VF · 小米 HyperOS</strong>
            </div>
          </div>
          <p className="settings-note">提示：在「工作台」里可以编辑 SKU、重新评估并起草版本化文件；在「全球合规监控」里可以更改重点市场、安排法规处理。</p>
        </Modal>
      )}
    </aside>
  );
}
