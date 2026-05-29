# Rime Pro Dict

可静态部署的 Rime 词典生成工具，支持在浏览器内解析专业词汇文档并生成合法的 `*.dict.yaml`、`*.custom.yaml` 和完整 ZIP 套件。

## 特性

- 浏览器本地处理：文件解析、拼音生成、词典组装、ZIP 导出都在前端完成
- 支持 `txt / csv / xlsx / xls`
- 输出合法 Rime 词典头和三列词条格式
- 支持目标 schema 选择，自动生成 `<schema_id>.custom.yaml`
- 提供 `.dict.yaml` 单文件下载和完整 ZIP 下载
- 使用 IndexedDB 保存本地历史，刷新页面后仍可重新下载
- 可直接部署到 GitHub Pages 或腾讯云 EdgeOne Pages

## 技术架构

### 前端

- Vite + Vue 3 + TypeScript
- Element Plus
- Vue Router（Hash 路由）
- Pinia
- Web Worker
- `xlsx`、`pinyin-pro`、`jszip`

## 开发

### 环境要求

- `Node.js >= 20`
- `pnpm >= 10`

### 安装依赖

```bash
pnpm install
```

### 本地运行

```bash
pnpm dev
```

默认地址：

- 前端：`http://localhost:5173`

### 构建与预览

```bash
pnpm build
pnpm preview
```

### 其他命令

```bash
pnpm type-check
pnpm lint
pnpm clean
```

## 使用流程

1. 打开“生成词典”页面并选择源文件
2. 配置解析选项、词典名称、排序策略、是否多重匹配
3. 选择目标 Rime 方案，或填写自定义 `schema id`
4. 点击生成，结果会自动保存到当前浏览器的本地历史
5. 下载 `.dict.yaml` 或完整 ZIP 套件

## 生成产物

完整 ZIP 中固定包含：

- `*.dict.yaml`
- `<schema_id>.custom.yaml`
- `README.md`
- `metadata.json`
- `input-options.json`

## Rime 兼容说明

- `sort` 只输出合法值：`by_weight` 或 `original`
- 主编码默认使用无调全拼
- 主词典只写全拼主码；简拼支持通过 `<schema_id>.custom.yaml` 补丁启用
- 所有词条统一输出为 `text<TAB>code<TAB>weight`
- 如果你已有同名 `<schema_id>.custom.yaml`，请先合并补丁内容再重新部署

## 内置示例词表

现在仓库内已经提供几组可以直接载入的示例词表：

- 临床常用医学词表
- 心内科高频词表
- 影像科报告词表
- 药学与处方词表
- 人工智能专业词表
- 法律文书高频词表

在“生成词典”页面点击对应示例即可直接试用，不需要先准备自己的源文件。

## 部署

### GitHub Pages

仓库内已提供 GitHub Actions Pages 部署工作流。默认 `base` 为：

```txt
/Rime-Pro-Dict/
```

如需在其他路径发布，可通过 `VITE_BASE_PATH` 覆盖。

### 腾讯云 EdgeOne Pages

这个项目是纯静态前端，适合直接托管到 EdgeOne Pages。对中国大陆用户来说，通常会比 GitHub Pages 更容易访问。

推荐配置：

1. 在 EdgeOne Pages 中连接当前 GitHub 仓库
2. 生产分支选择 `main`
3. 构建命令填写：

```bash
pnpm install && pnpm build
```

4. 输出目录填写：

```txt
frontend/dist
```

5. 环境变量建议设置：

```txt
VITE_BASE_PATH=/
```

说明：

- 如果 EdgeOne Pages 挂在根域名或二级域名下，`VITE_BASE_PATH` 用 `/`
- 如果 EdgeOne Pages 挂在某个子路径下，例如 `/rime/`，则改成：

```txt
VITE_BASE_PATH=/rime/
```

- 当前前端使用 hash 路由，所以刷新页面时不依赖服务端重写规则，静态托管兼容性较好

## 目录说明

```txt
rime-pro-dict/
├── frontend/                 # 当前产品主路径
│   ├── public/docs/          # 内置示例词表静态资源
│   ├── src/services/dictionary/
│   ├── src/views/
│   ├── src/router/
│   └── src/types/
├── docs/                     # 示例词表源文档
└── .github/workflows/        # GitHub Pages 部署工作流
```

## 许可证

MIT
