# Rime Pro Dict

可静态部署的 Rime 词典生成工具，支持在浏览器内解析专业词汇文档并生成合法的 `*.dict.yaml`、`*.custom.yaml` 和完整 ZIP 套件。

## 特性

- 浏览器本地处理：文件解析、拼音生成、词典组装、ZIP 导出都在前端完成
- 支持 `txt / csv / xlsx / xls`
- 输出合法 Rime 词典头和三列词条格式
- 支持目标 schema 选择，自动生成 `<schema_id>.custom.yaml`
- 提供 `.dict.yaml` 单文件下载和完整 ZIP 下载
- 使用 IndexedDB 保存本地历史，刷新页面后仍可重新下载
- 可直接部署到 GitHub Pages

## 技术架构

### 前端

- Vite + Vue 3 + TypeScript
- Element Plus
- Vue Router（Hash 路由）
- Pinia
- Web Worker
- `xlsx`、`pinyin-pro`、`jszip`

### 历史实现

- 仓库中保留 `backend/` 目录作为历史参考
- 当前产品主路径不再依赖 Express API 或运行时服务端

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
- 多重匹配会附加简拼与首字母编码
- 所有词条统一输出为 `text<TAB>code<TAB>weight`
- 如果你已有同名 `<schema_id>.custom.yaml`，请先合并补丁内容再重新部署

## GitHub Pages

仓库内已提供 GitHub Actions Pages 部署工作流。默认 `base` 为：

```txt
/Rime-Pro-Dict/
```

如需在其他路径发布，可通过 `VITE_BASE_PATH` 覆盖。

## 目录说明

```txt
rime-pro-dict/
├── frontend/                 # 当前产品主路径
│   ├── src/services/dictionary/
│   ├── src/views/
│   ├── src/router/
│   └── src/types/
├── backend/                  # 历史服务端实现，仅供参考
├── docs/                     # 示例文档
└── .github/workflows/        # Pages 部署工作流
```

## 许可证

MIT
