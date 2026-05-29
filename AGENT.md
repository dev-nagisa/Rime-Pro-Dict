# Rime Pro Dict - AI Agent 开发指南

## 项目状态

当前项目已经收敛为**纯静态前端工具**：

- 主产品路径位于 `frontend/`
- 词典解析、拼音生成、Rime 文件生成、ZIP 导出、历史记录都在浏览器内完成
- 默认部署目标为 GitHub Pages
- `backend/` 保留为历史实现参考，不再参与当前产品主流程

## 开发前必读

1. 先读取 `Context.md`
2. 再读取本文件
3. 默认遵循“最小必要修改”原则
4. 除非用户明确要求，不要操作 git

## 当前架构

### 前端主链路

- `frontend/src/views/Home.vue`
  - 首页，说明静态部署与本地处理能力
- `frontend/src/views/Upload.vue`
  - 本地生成页，负责文件选择、参数配置、触发 worker 生成
- `frontend/src/views/Dictionaries.vue`
  - 本地历史页，读取 IndexedDB 记录并提供重新下载
- `frontend/src/views/Help.vue`
  - Rime 安装与兼容说明

### 核心服务

- `frontend/src/services/dictionary/index.ts`
  - 前端服务入口，负责调 worker、读写历史、触发下载
- `frontend/src/services/dictionary/worker/dictionary.worker.ts`
  - 浏览器端词典生成主逻辑
- `frontend/src/services/dictionary/history.ts`
  - IndexedDB 历史记录
- `frontend/src/services/dictionary/exporter.ts`
  - `.dict.yaml` 与 ZIP 下载

### 类型与工具

- `frontend/src/types/index.ts`
  - 解析选项、生成选项、历史记录、worker 载荷等核心类型
- `frontend/src/utils/schema.ts`
  - 常见 schema 预设
- `frontend/src/utils/file.ts`
  - 文件名与下载工具

## Rime 规则约束

实现或修改词典生成逻辑时，必须保持以下规则：

1. `*.dict.yaml` 头部至少包含：
   - `name`
   - `version`
   - `sort`
   - `use_preset_vocabulary`
   - `columns`
2. `sort` 只能输出合法值：
   - `by_weight`
   - `original`
3. 词条必须统一使用三列格式：
   - `text<TAB>code<TAB>weight`
4. 主编码默认使用无调全拼
5. 多重匹配生成的每一条扩展编码都必须是独立合法词条
6. `<schema_id>.custom.yaml` 必须按目标 schema 生成，不能再按词典名生成无效补丁

## 开发建议

### 修改生成逻辑

优先修改：

- `frontend/src/services/dictionary/worker/dictionary.worker.ts`

不要优先去改历史 `backend/` 逻辑，除非用户明确要求对照或迁移。

### 修改历史记录

优先修改：

- `frontend/src/services/dictionary/history.ts`
- `frontend/src/views/Dictionaries.vue`

### 修改部署

优先修改：

- `frontend/vite.config.ts`
- `.github/workflows/deploy.yml`
- `package.json`

## 调试建议

- 本地开发使用 `pnpm dev`
- 构建验证使用 `pnpm build`
- 类型验证使用 `pnpm type-check`
- 浏览器回归重点覆盖：
  - 上传 txt/csv/xlsx
  - 生成并下载 `.dict.yaml`
  - 生成并下载 ZIP
  - 刷新页面后历史仍在
  - 删除历史后不可重新下载

## 历史目录说明

`backend/` 中保留了旧的 Express + 文件系统实现，可用于：

- 对照旧解析规则
- 提取历史业务逻辑
- 理解项目演进

但不要再把它当成当前产品真实依赖。
