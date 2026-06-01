<template>
    <div class="help-page">
        <div class="container help-layout">
            <section class="card intro-card">
                <p class="eyebrow">详细操作说明</p>
                <h1>如何把生成结果真正接入 Rime</h1>
                <p>
                    这个工具生成的是本地可下载的 Rime 词典套件。默认产物包含主词典、目标方案补丁、说明文件与
                    metadata，不依赖后端服务。
                </p>
            </section>

            <RimeSetupGuide />

            <section class="help-grid">
                <article class="card">
                    <h2>1. 先在生成页选对目标方案</h2>
                    <p>常见预设已经内置了官方常用方案，例如 `luna_pinyin`、`luna_pinyin_simp`、`luna_pinyin_fluency`、`double_pinyin_flypy`、`double_pinyin_mspy`。如果你使用自定义方案，再手动填写真实的 schema id。</p>
                </article>

                <article class="card">
                    <h2>2. 优先下载 ZIP 压缩包</h2>
                    <p>ZIP 中固定包含：</p>
                    <ul>
                        <li>`*.dict.yaml` 主词典</li>
                        <li>`&lt;schema_id&gt;.custom.yaml` 方案补丁</li>
                        <li>`README.md` 安装说明</li>
                        <li>`metadata.json` 生成元数据</li>
                    </ul>
                </article>

                <article class="card">
                    <h2>3. 复制到 Rime 用户目录</h2>
                    <ul>
                        <li>macOS 鼠须管：`~/Library/Rime/`</li>
                        <li>Windows 小狼毫：`%APPDATA%\\Rime\\`</li>
                        <li>Linux：`~/.local/share/fcitx5/rime/` 或 `~/.config/ibus/rime/`</li>
                    </ul>
                    <p>复制完成后，不会自动生效。你还需要重新部署一次 Rime。</p>
                </article>

                <article class="card">
                    <h2>4. 如果已经有同名文件</h2>
                    <p>不要直接覆盖。请把生成的补丁内容合并到现有 `&lt;schema_id&gt;.custom.yaml` 后再重新部署。</p>
                </article>
            </section>

            <section class="card detail-card">
                <h2>补充说明</h2>
                <div class="detail-grid">
                    <div>
                        <h3>词典头部</h3>
                        <p>生成的 `sort` 只写合法值 `by_weight` 或 `original`，不会再输出无效配置。</p>
                    </div>
                    <div>
                        <h3>主编码策略</h3>
                        <p>主码默认使用无调全拼。简拼和首字母不是直接写进词典，而是通过 `custom.yaml` 里的拼写规则启用，这样更符合 Rime 的真实工作方式。</p>
                    </div>
                    <div>
                        <h3>英文与混合词</h3>
                        <p>所有词条都统一写成 `text&lt;TAB&gt;code&lt;TAB&gt;weight` 三列格式，避免旧逻辑中的不合法两列行。</p>
                    </div>
                    <div>
                        <h3>静态部署</h3>
                        <p>前端使用 hash 路由并支持 `base` 配置，可直接发布到 GitHub Pages 或腾讯云 EdgeOne Pages。</p>
                    </div>
                    <div>
                        <h3>重新部署提醒</h3>
                        <p>第一次配置完成后要重新部署。以后每次你改 `custom.yaml`、新增词典或替换词库文件，也都要重新部署一次，Rime 才会重新编译并加载新内容。</p>
                    </div>
                </div>
            </section>
        </div>
    </div>
</template>

<script setup lang="ts">
import RimeSetupGuide from '@/components/RimeSetupGuide.vue';
</script>

<style scoped>
.help-page {
    padding: 28px 0 56px;
}

.help-layout {
    display: grid;
    gap: 20px;
}

.eyebrow {
    margin-bottom: 12px;
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: var(--accent-strong);
}

.intro-card p:last-child {
    color: var(--ink-soft);
    line-height: 1.8;
    margin-top: 12px;
}

.help-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 18px;
}

.help-grid h2,
.detail-card h2 {
    margin-bottom: 12px;
}

.help-grid p,
.help-grid li,
.detail-card p {
    color: var(--ink-soft);
    line-height: 1.8;
}

.help-grid ul {
    padding-left: 20px;
}

.detail-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 18px;
}

.detail-grid h3 {
    margin-bottom: 8px;
}

@media (max-width: 860px) {
    .help-page {
        padding: 22px 0 40px;
    }

    .help-grid,
    .detail-grid {
        grid-template-columns: 1fr;
    }
}

@media (max-width: 640px) {
    .help-layout {
        gap: 14px;
    }

    .intro-card h1 {
        font-size: 28px;
        line-height: 1.25;
    }

    .help-grid {
        gap: 12px;
    }

    .help-grid h2,
    .detail-card h2 {
        font-size: 22px;
    }

    .help-grid p,
    .help-grid li,
    .detail-card p {
        font-size: 14px;
        line-height: 1.75;
    }
}

@media (max-width: 420px) {
    .intro-card h1 {
        font-size: 24px;
    }

    .help-grid h2,
    .detail-card h2 {
        font-size: 20px;
    }

    .detail-grid {
        gap: 14px;
    }
}
</style>
