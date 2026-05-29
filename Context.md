# Rime Pro Dict - AI 对话上下文缓存

本文件用于记录 AI Agent 在每次对话中的思考过程、技术决策和实现细节，确保上下文的连续性和可追溯性。

## 历史对话记录

### 会话 1 - 项目初始实现（2026-02-27）

**任务目标**：实现完整的 Rime Pro Dict 项目，包括前端、后端和文档

**思考过程**：

#### 1. 技术选型分析
- **前端**：选择 Vue 3 + Vite + TypeScript + Element Plus
  - 理由：Vue 3 Composition API 便于逻辑复用，Vite 开发体验好，TypeScript 提供类型安全，Element Plus 设计简洁适合目标用户
- **后端**：选择 Express + TypeScript + pinyin-pro + xlsx
  - 理由：Express 灵活稳定，TypeScript 前后端统一，pinyin-pro 功能完善，xlsx 处理 Excel 标准库

#### 2. 架构设计
- **分层架构**：前端（视图层→组件层→API层）、后端（路由层→控制器层→服务层）
- **数据流**：用户上传→前端预览→后端解析→生成词库→返回结果
- **存储策略**：文件系统存储词库 + JSON 元数据，无需数据库

#### 3. 实施计划
将项目分为 4 个阶段：
- Phase 1: 项目初始化（根目录配置、后端、前端）
- Phase 2: 后端核心功能（词库解析、Rime生成、API接口）
- Phase 3: 前端核心功能（页面、组件、API集成）
- Phase 4: 文档（README.md、AGENT.md）

#### 4. 关键技术决策

**文件上传处理**
- 决策：使用 Multer 处理文件上传
- 理由：Express 生态标准库，功能完善，支持大小限制和类型验证

**拼音生成**
- 决策：使用 pinyin-pro 库
- 理由：维护活跃，支持多音字处理，API 简洁

**词库存储**
- 决策：文件系统存储 + JSON 元数据
- 理由：简单直接，词库文件可直接下载使用

#### 5. 实现细节

**后端核心服务**
- `dictParser.ts`：解析 txt/csv/xlsx，生成拼音映射
- `rimeGenerator.ts`：生成 Rime 格式 YAML，管理权重和排序

**API 设计**
- `POST /api/upload/document` - 上传并解析
- `POST /api/upload/generate` - 上传并生成
- `GET /api/dictionaries` - 获取列表
- `GET /api/dictionaries/:id/download` - 下载
- `DELETE /api/dictionaries/:id` - 删除

**前端页面**
- Home.vue：功能介绍 + 快速开始
- Upload.vue：分步骤上传配置
- Dictionaries.vue：词库管理
- Help.vue：使用说明

**组件设计**
- FileUploader：拖拽上传
- DictPreview：词库预览
- DictCard：信息卡片
- LoadingBar：进度指示

#### 6. 遇到的挑战和解决方案

**拼音多音字处理**
- 问题：一个汉字可能有多个读音
- 解决：pinyin-pro 提供常用读音优先，未来可添加自定义映射

**大文件处理**
- 问题：可能超时或内存溢出
- 解决：设置 50MB 限制，添加请求限流，未来考虑流式处理

**类型定义一致性**
- 问题：前后端类型可能不一致
- 解决：保持 API 响应格式稳定，建议未来使用工具同步类型

#### 7. 项目结构

```
rime-pro-dict/
├── frontend/           # Vue 3 前端
│   ├── src/
│   │   ├── components/ # 可复用组件
│   │   ├── views/      # 页面视图
│   │   ├── api/        # API 调用
│   │   ├── router/     # 路由
│   │   ├── types/      # 类型定义
│   │   └── styles/     # 样式
│   └── package.json
├── backend/            # Express 后端
│   ├── src/
│   │   ├── controllers/ # 控制器
│   │   ├── routes/     # 路由
│   │   ├── services/   # 服务
│   │   └── types/      # 类型
│   └── package.json
├── dist/               # 词库文件
├── docs/               # 文档
└── .github/            # CI/CD
```

#### 8. 完成情况

**已完成**：
- ✅ Phase 1: 项目初始化
- ✅ Phase 2: 后端核心功能
- ✅ Phase 3: 前端核心功能
- ✅ Phase 4: 文档
- ✅ plan.md 完整实现计划
- ✅ AGENT.md 开发指南

**项目状态**：核心功能已全部实现，可以投入使用

#### 9. 未来优化方向

**功能增强**：
- 支持更多文档格式（JSON、XML）
- 批量上传和处理
- 词库合并和去重
- 自定义拼音映射编辑器

**性能优化**：
- 流式处理大文件
- Redis 缓存
- CDN 加速
- Web Worker 前端处理

**用户体验**：
- 实时预览词库效果
- 拖拽排序条目
- 配置导入导出
- 主题切换

---

## 技术决策记录

### 已定决策
| 决策内容 | 选择方案 | 理由 | 时间 |
|---------|---------|------|------|
| 前端框架 | Vue 3 | Composition API 便于逻辑复用 | 2026-02-27 |
| 构建工具 | Vite | 开发体验好，构建速度快 | 2026-02-27 |
| 组件库 | Element Plus | 简洁轻量，适合目标用户 | 2026-02-27 |
| 后端框架 | Express | 灵活稳定，生态丰富 | 2026-02-27 |
| 拼音库 | pinyin-pro | 功能完善，支持多音字 | 2026-02-27 |
| 存储方式 | 文件系统 | 简单直接，无需数据库 | 2026-02-27 |
| 状态管理 | Pinia | Vue 3 推荐，TS 支持好 | 2026-02-27 |
| monorepo 管理 | pnpm workspace | 原生支持，高效去重，简洁命令 | 2026-02-27 |

### 待决策事项
| 待决策内容 | 当前状态 | 备注 |
|-----------|---------|------|
| 用户认证 | 未实现 | 当前无需登录 |
| 词库版本管理 | 未实现 | 未来可考虑 |
| 类型同步方案 | 待研究 | 前后端类型同步 |

---

## 文件位置索引

### 关键文件速查
- **项目规划**: `plan.md`
- **开发指南**: `AGENT.md`
- **词库解析**: `backend/src/services/dictParser.ts`
- **词库生成**: `backend/src/services/rimeGenerator.ts`
- **上传路由**: `backend/src/routes/upload.ts`
- **词库路由**: `backend/src/routes/dictionary.ts`
- **前端入口**: `frontend/src/main.ts`
- **路由配置**: `frontend/src/router/index.ts`
- **API 封装**: `frontend/src/api/index.ts`

---

## 会话模板

### 新会话开始时

```markdown
## 会话 [序号] - [任务描述] ([日期])

**任务目标**：[简述本次会话的目标]

**上下文回顾**：
[从之前的 Context.md 或 plan.md 中回顾关键信息]

**思考过程**：
[本次会话的思考过程]
```

### 会话结束时

```markdown
**完成情况**：
- ✅ [已完成的任务]
- ⏳ [进行中的任务]
- ❌ [未完成的任务]

**下一步计划**：
[下次会话的计划]

**需要更新的文档**：
- [ ] Context.md
- [ ] plan.md
- [ ] AGENT.md
- [ ] README.md
```

---

### 会话 2 - 重构为 pnpm monorepo（2026-02-27）

**任务目标**：将项目重构为 pnpm monorepo，使用 pnpm workspace 特性

**思考过程**：

#### 1. 问题分析
用户指出当前的安装命令过于复杂（`install:all`），并且已经在 package.json 中指定了 pnpm，为什么不使用 pnpm 的 monorepo 特性。确实，之前的设计是手动使用 concurrently 并行运行命令，这不是最佳实践。

#### 2. 技术决策

**决策**：使用 pnpm workspace 管理 monorepo
**理由**：
- pnpm workspace 是原生支持 monorepo 的方案
- 自动处理依赖，根目录的依赖会自动链接到子包
- 简化安装和构建命令
- 更好的依赖去重和共享
- 高效的磁盘空间利用

#### 3. 实施方案

**创建 pnpm-workspace.yaml**：
```yaml
packages:
  - 'frontend'
  - 'backend'
```

**重构根目录 package.json**：
- 移除 `concurrently` 依赖（不再需要）
- 使用 `pnpm -r` 或 `pnpm --r` 对所有 workspace 包执行命令
- 使用 `pnpm --filter` 对特定包执行命令
- 使用 `pnpm --r --parallel` 并行执行命令

**新的命令体系**：
- `pnpm install` - 安装所有 workspace 依赖（替代 `npm run install:all`）
- `pnpm dev` - 并行启动前端和后端（替代 `npm run dev`）
- `pnpm build` - 构建所有包（替代 `npm run build`）
- `pnpm dev:backend` - 单独启动后端
- `pnpm dev:frontend` - 单独启动前端
- `pnpm type-check` - 类型检查所有包
- `pnpm lint` - 代码检查所有包
- `pnpm clean` - 清理构建产物和依赖
- `pnpm clean:deps` - 清理 pnpm store

#### 4. 优势对比

| 方面 | 之前 | 现在 |
|-----|------|------|
| 安装依赖 | 需要运行 `npm run install:all`，手动切换目录 | `pnpm install` 一步完成 |
| 启动开发服务器 | 依赖 concurrently，需要额外依赖 | `pnpm dev` 并行启动，原生支持 |
| 依赖管理 | 各包独立安装，可能有重复 | 自动去重和链接，节省空间 |
| 命令简洁性 | 需要嵌套命令 `cd backend && npm run xxx` | `pnpm --filter backend xxx` |

#### 5. 完成情况

**已完成**：
- ✅ 创建 `pnpm-workspace.yaml`
- ✅ 重构根目录 `package.json`，简化命令
- ✅ 更新 `README.md`，更新安装和运行说明
- ✅ 更新项目结构说明，添加 monorepo 优势说明

**项目状态**：已成功重构为 pnpm monorepo，命令更加简洁高效

#### 6. 文件变更

- 新增：`pnpm-workspace.yaml`
- 修改：`package.json`（根目录）
- 修改：`README.md`（更新安装部署章节）

---

### 会话 3 - 词库功能优化（2026-02-27）

**任务目标**：优化词库生成功能，修复问题并完善用户体验

**思考过程**：

#### 1. 问题分析
用户反馈词库导入 Rime 鼠须管后不能被识别，分析发现需要手动在 default.yaml 中添加词库引用。

#### 2. 优化内容

**权重逻辑**：
- 基础权重：默认1000，最高9999
- 根据词的出现次数递增权重
- 多重匹配时根据匹配度递减：100% → 90% → 80% → 60% → 40%

**多重匹配**：
- 中文：全拼带声调 → 全拼不带声调 → 声母缩写 → 首字母缩写
- 英文：原样 → 全小写 → 全大写 → 词首缩写

**拼音格式**：
- 保留空格分隔（如 `kǎ fāng fēn bù`）
- 方便用户查看和调试

**词库名称**：
- 中文名称转换为不带声调的拼音（如 "医学术语" → "yi xue shu yu"）

#### 3. 完成情况

**已完成**：
- ✅ 修复权重计算逻辑
- ✅ 添加多重匹配功能，默认开启
- ✅ 保留拼音空格格式
- ✅ 中文名称转换为拼音
- ✅ 更新 README.md 文档
- ✅ 添加医学术语示例文档

**项目状态**：词库生成功能基本完善，可正常使用
