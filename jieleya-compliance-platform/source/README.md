# 洁丽雅出海合规平台 · 视频 Demo 交互复刻

按会议视频中演示的「洁丽雅出海合规平台」复刻的可交互本地演示。它把视频里出现的三个核心工作流串在了一起：SKU 工作台 → 分法域周度评估 → 分语言文件起草，同时补充了视频中讲到的全球合规监控与全球法规查询。

**在线访问（GitHub Pages，可分享给团队）：<https://sophia-zhang101.github.io/jieleya-compliance-platform/>**

本地预览：<http://127.0.0.1:4180/>

![首页](docs/screenshots/home.png)

## 页面与流程

- **首页**：问候语、自然语言工作输入、8 项工作提醒、澳大利亚/马来西亚合规提醒。输入框会用本地关键词匹配到工作台评估、起草、监控或法规入口（演示版未接入外部大模型）。
- **工作台**：15 个 SKU 的独立档案、搜索与新增产品。每个 SKU 支持编辑规格与 BOM、上传相关文件、查看标签稿预览、按澳大利亚/马来西亚空间切换。
- **法域空间**：
  - 合规状态：周度评估卡片、1/6/1 或 1/7/0 要求统计、下一步与本周引用；
  - 合规评估：按已满足 / 待确认 / 尚未满足分组，展开查看证据、建议行动与引用法规；可重新执行本周评估、导出 Markdown 报告草稿；
  - 文件起草：锁定法域与语言，护理标签、合规声明、数量标识三种模板；保存生成新版本，提交合规复核，马来西亚空间支持 English / Bahasa Melayu 双语言独立草稿箱；
  - 记录：按时间回看草稿、评估与文件变更。
- **全球合规监控**：
  - 合规总览：4 个统计指标、市场准入矩阵与 SVG 世界地图、7 项风险事项、监控中断提示；
  - 重点市场：按区域选择市场，矩阵/地图/统计同步更新；
  - 产品线：20 条产品线、产品大类筛选、市场状态抽屉（检测 / 标签 / 单证 / 待法务判断）、送检清单与 CSV 导出；
  - 法规变化：主题与相关性筛选、行动建议展开、安排处理、忽略/恢复、14 项临近日期；
  - 本周简报与信源状态弹窗。
- **全球法规查询**：33 部演示法规，按市场、主题与状态筛选；详情页包含核心要求、企业影响、建议行动、中文参考与英文原文切换、法规引用复制、关联 SKU。
- **界面**：浅色/深色主题；桌面与 390px 移动端的响应式布局；所有数据（SKU、草稿、评估时间、重点市场、安排处理等）保存在浏览器 localStorage。

## 运行

```bash
npm install
npm run dev     # http://127.0.0.1:4180/
# 或
npm run build
npm run preview # http://127.0.0.1:4180/
# GitHub Pages 子路径构建（HashRouter + /jieleya-compliance-platform/ base）
npm run build:gh  # dist-gh/
```

GitHub Pages 版本使用 HashRouter，因此像 `#/workbench/JLY-TW-001?space=au&tab=assessment` 这样的深链可以直接刷新和转发。

源码已同步到 GitHub Pages 仓库的 `jieleya-compliance-platform/source/` 目录；公开站点文件位于同一目录下的 `index.html` 与 `assets/`。

技术栈：React 19、React Router、TypeScript、Vite、d3-geo + world-atlas、lucide-react。界面字体使用小米 HyperOS 官方 Web 字体 CDN 的 MiSans VF，离线时回退到 PingFang SC / 系统字体。

## 演示数据说明

- 产品、任务、评估、法规均为根据视频内容整理的演示样例，**不构成法律意见**，不能作为出货或报关依据。
- 「安排处理」「忽略/恢复」等交互只保存在当前浏览器；视频里提到的多角色协同、真实抓取和真实大模型问答尚未接入。
- 左侧底部「设置」可重置演示数据。localStorage key 为 `jieleya-compliance-demo-v1`。

## 目录

```
src/
  components/      Sidebar、Modal/Drawer、产品插画、世界地图等
  data/            SKU、评估、法规、监控、草稿与首页数据
  pages/           Home / Workbench / WorkbenchDetail / Monitor / Regulations
  store/           AppStore：主题、持久化状态与操作
  styles.css       完整视觉系统与响应式样式
docs/screenshots/  最终页面截图
```

更多截图：[工作台](docs/screenshots/workbench.png) · [合规状态](docs/screenshots/status.png) · [文件起草](docs/screenshots/drafting.png) · [全球合规监控](docs/screenshots/monitor.png) · [法规详情](docs/screenshots/regulations.png)
