<template>
    <div class="home-page">
        <section class="hero">
            <div class="container hero-grid">
                <div class="hero-copy">
                    <p class="eyebrow">给专业人员准备的词库工具</p>
                    <h1>把你的专业词表<br>变成能直接用的输入法词库</h1>
                    <p class="lead">
                        如果你是医生、老师、研究人员，或者经常要输入固定专业词语，这个工具可以帮你把已有词表整理成
                        Rime 输入法词库。整个过程都在浏览器里完成，不需要把文件传到服务器。
                    </p>
                    <div class="hero-actions">
                        <el-button type="primary" size="large" @click="goToUpload">
                            <el-icon><MagicStick /></el-icon>
                            现在开始
                        </el-button>
                        <el-button size="large" @click="goToHelp">
                            <el-icon><Guide /></el-icon>
                            看详细说明
                        </el-button>
                    </div>
                    <ul class="hero-points">
                        <li>不上传原始文件，适合病历模板、科室术语、药名词表</li>
                        <li>自动生成输入法需要的文件，下载后就能导入</li>
                        <li>浏览器会记住你生成过的词库，刷新后也能再下载</li>
                    </ul>
                </div>

                <div class="hero-panel card">
                    <div class="panel-header">
                        <span class="panel-badge">你只需要做三件事</span>
                        <span class="panel-status">全程本地完成</span>
                    </div>
                    <div class="pipeline">
                        <div class="pipeline-item">
                            <span class="step">01</span>
                            <div>
                                <h3>准备词表</h3>
                                <p>把术语整理成文本、表格或 Excel 文件，一行一个词最方便。</p>
                            </div>
                        </div>
                        <div class="pipeline-item">
                            <span class="step">02</span>
                            <div>
                                <h3>点击生成</h3>
                                <p>工具会自动整理拼音、生成词库文件，并按你选择的系统准备导入文件。</p>
                            </div>
                        </div>
                        <div class="pipeline-item">
                            <span class="step">03</span>
                            <div>
                                <h3>下载并导入</h3>
                                <p>下载后复制到输入法目录，重新部署一次，就能开始使用。</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>

        <section class="quick-guide">
            <div class="container">
                <div class="section-head">
                    <div>
                        <p class="eyebrow">首页快速说明</p>
                        <h2>先装输入法，再生成词库</h2>
                    </div>
                </div>

                <div class="guide-grid">
                    <article class="guide-card card">
                        <h3>第一步：先安装输入法</h3>
                        <p>请先下载并安装 Rime 输入法，不同系统名字不一样，但都来自同一个官网。</p>
                        <div class="platform-list">
                            <a href="https://rime.im/download" target="_blank" rel="noreferrer">Windows：小狼毫</a>
                            <a href="https://rime.im/download" target="_blank" rel="noreferrer">macOS：鼠须管</a>
                            <a href="https://rime.im/download" target="_blank" rel="noreferrer">Linux：中州韵</a>
                        </div>
                        <p class="guide-note">下载入口已核对为 Rime 官网下载页。</p>
                        <el-button class="guide-link-button" plain @click="goToHelp">打开 Rime 配置向导</el-button>
                    </article>

                    <article class="guide-card card">
                        <h3>第二步：上传你的词表</h3>
                        <p>进入“生成词典”页面，上传你的专业词表。比如药品名、疾病名、检查项目、常用模板词语。</p>
                        <ul>
                            <li>支持 txt、csv、xlsx、xls</li>
                            <li>不懂复杂设置时，保持默认即可</li>
                            <li>如果是 Excel，一般选择第一张表、第一列就可以</li>
                            <li>如果暂时没有自己的词表，也可以直接载入现成示例</li>
                        </ul>
                    </article>

                    <article class="guide-card card">
                        <h3>第三步：下载生成结果</h3>
                        <p>生成后建议直接下载 ZIP。里面已经包含主词库文件、导入用补丁文件和操作说明。</p>
                        <ul>
                            <li>如果只想拿核心词库，也可以单独下载 `.dict.yaml`</li>
                            <li>浏览器会自动保存你的生成记录，方便以后重新下载</li>
                        </ul>
                    </article>

                    <article class="guide-card card">
                        <h3>第四步：导入输入法</h3>
                        <p>把下载好的文件复制到 Rime 用户目录，然后在输入法菜单里点击“重新部署”。</p>
                        <ul>
                            <li>Windows：`%APPDATA%\\Rime\\`</li>
                            <li>macOS：`~/Library/Rime/`</li>
                            <li>Linux：`~/.local/share/fcitx5/rime/` 或 `~/.config/ibus/rime/`</li>
                        </ul>
                    </article>

                    <article class="guide-card card">
                        <h3>也可以直接试用现成示例</h3>
                        <p>如果你只是想先看看效果，不必自己准备文件，页面里已经放好了几组专业词表。</p>
                        <ul>
                            <li>临床常用医学词表</li>
                            <li>心内科高频词表</li>
                            <li>影像科报告词表</li>
                            <li>药学与处方词表</li>
                            <li>人工智能专业词表</li>
                            <li>法律文书高频词表</li>
                        </ul>
                    </article>
                </div>
            </div>
        </section>

        <section class="history-preview">
            <div class="container">
                <div class="section-head">
                    <div>
                        <p class="eyebrow">你已经生成过的词库</p>
                        <h2>最近的本地记录</h2>
                    </div>
                    <el-button link @click="goToDictionaries">
                        查看全部
                        <el-icon><ArrowRight /></el-icon>
                    </el-button>
                </div>

                <div v-if="loading" class="empty card">正在读取本地历史…</div>
                <div v-else-if="recentDictionaries.length === 0" class="empty card">
                    还没有本地记录。你生成第一份词库后，会自动显示在这里。
                </div>
                <div v-else class="history-grid">
                    <article v-for="record in recentDictionaries" :key="record.id" class="history-card card">
                        <div class="history-card-head">
                            <div>
                                <h3>{{ record.dictionaryName }}</h3>
                                <p>{{ record.tableName }} · {{ record.schemaId }}</p>
                            </div>
                            <el-tag type="warning">已保存</el-tag>
                        </div>
                        <div class="history-stats">
                            <span>{{ record.entryCount }} 条词条</span>
                            <span>{{ record.statistics.codeCount }} 个编码</span>
                        </div>
                        <div class="history-actions">
                            <el-button size="small" @click="downloadYamlRecord(record.id)">下载词典</el-button>
                            <el-button size="small" type="primary" plain @click="downloadBundleRecord(record.id)">
                                下载 ZIP
                            </el-button>
                        </div>
                    </article>
                </div>
            </div>
        </section>
    </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import type { DictionaryHistoryRecord } from '@/types';
import {
    downloadDictionaryBundle,
    downloadDictionaryYaml,
    listDictionaryHistory,
} from '@/services/dictionary';

const router = useRouter();
const loading = ref(false);
const recentDictionaries = ref<DictionaryHistoryRecord[]>([]);

// 跳转到生成页。
const goToUpload = (): void => {
    router.push('/upload');
};

// 跳转到帮助页。
const goToHelp = (): void => {
    router.push('/help');
};

// 跳转到历史页。
const goToDictionaries = (): void => {
    router.push('/dictionaries');
};

// 加载最近历史记录。
const loadRecentDictionaries = async (): Promise<void> => {
    loading.value = true;
    try {
        recentDictionaries.value = (await listDictionaryHistory()).slice(0, 3);
    } catch (error) {
        console.error('加载本地历史失败:', error);
        ElMessage.error(error instanceof Error ? error.message : '加载本地历史失败');
    } finally {
        loading.value = false;
    }
};

// 下载主词典文件。
const downloadYamlRecord = async (id: string): Promise<void> => {
    try {
        await downloadDictionaryYaml(id);
        ElMessage.success('词典文件已开始下载');
    } catch (error) {
        console.error('下载词典失败:', error);
        ElMessage.error(error instanceof Error ? error.message : '下载词典失败');
    }
};

// 下载完整 ZIP。
const downloadBundleRecord = async (id: string): Promise<void> => {
    try {
        await downloadDictionaryBundle(id);
        ElMessage.success('ZIP 套件已开始下载');
    } catch (error) {
        console.error('下载 ZIP 失败:', error);
        ElMessage.error(error instanceof Error ? error.message : '下载 ZIP 失败');
    }
};

onMounted(() => {
    loadRecentDictionaries();
});
</script>

<style scoped>
.home-page {
    padding-bottom: 40px;
}

.hero {
    padding: 28px 0 18px;
}

.hero-grid {
    display: grid;
    grid-template-columns: minmax(0, 1.2fr) minmax(320px, 0.8fr);
    gap: 28px;
    align-items: stretch;
}

.hero-copy {
    padding: 10px 6px 10px 0;
}

.eyebrow {
    font-size: 12px;
    letter-spacing: 0.08em;
    color: var(--accent-strong);
    margin-bottom: 10px;
    font-weight: 700;
}

.hero-copy h1 {
    font-size: 40px;
    line-height: 1.15;
    margin-bottom: 16px;
    color: var(--ink-strong);
}

.lead {
    max-width: 640px;
    font-size: 16px;
    line-height: 1.75;
    color: var(--ink-soft);
}

.hero-actions {
    display: flex;
    gap: 14px;
    margin: 22px 0 18px;
}

.hero-points {
    list-style: none;
    display: grid;
    gap: 10px;
    color: var(--ink-soft);
}

.hero-points li::before {
    content: '◆';
    color: var(--accent-strong);
    margin-right: 10px;
}

.hero-panel {
    position: relative;
    overflow: hidden;
}

.hero-panel::after {
    content: '';
    position: absolute;
    inset: auto -40px -64px auto;
    width: 180px;
    height: 180px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(217, 119, 6, 0.18), transparent 70%);
}

.panel-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 20px;
}

.panel-badge,
.panel-status {
    font-size: 12px;
    padding: 8px 10px;
    border-radius: 999px;
    background: rgba(154, 52, 18, 0.08);
    color: var(--accent-strong);
    font-weight: 700;
}

.pipeline {
    display: grid;
    gap: 16px;
}

.pipeline-item {
    display: grid;
    grid-template-columns: 56px 1fr;
    gap: 14px;
    align-items: start;
}

.step {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 56px;
    height: 56px;
    border-radius: 18px;
    background: linear-gradient(145deg, #e9b96e, #c77721);
    color: white;
    font-weight: 800;
    letter-spacing: 0.08em;
}

.pipeline-item h3 {
    margin-bottom: 6px;
    font-size: 18px;
}

.pipeline-item p {
    color: var(--ink-soft);
    line-height: 1.7;
}

.facts {
    padding: 12px 0 24px;
}

.quick-guide {
    padding: 8px 0 22px;
}

.history-preview {
    padding: 12px 0;
}

.section-head {
    display: flex;
    justify-content: space-between;
    align-items: end;
    margin-bottom: 18px;
}

.section-head h2 {
    font-size: 28px;
}

.empty {
    color: var(--ink-soft);
}

.guide-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 16px;
}

.guide-card h3 {
    font-size: 20px;
    margin-bottom: 10px;
}

.guide-card p,
.guide-card li {
    color: var(--ink-soft);
    line-height: 1.75;
}

.guide-card ul {
    padding-left: 18px;
    margin-top: 10px;
}

.platform-list {
    display: grid;
    gap: 8px;
    margin: 12px 0 8px;
}

.platform-list a {
    display: inline-flex;
    padding: 10px 12px;
    border-radius: 12px;
    background: rgba(255, 248, 233, 0.78);
    color: var(--accent-strong);
    text-decoration: none;
    font-weight: 600;
}

.guide-note {
    font-size: 13px;
}

.guide-link-button {
    margin-top: 14px;
}

.history-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 18px;
}

.history-card-head {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 16px;
}

.history-card-head h3 {
    font-size: 18px;
    margin-bottom: 4px;
}

.history-card-head p,
.history-stats {
    color: var(--ink-soft);
}

.history-stats {
    display: flex;
    gap: 12px;
    margin-bottom: 18px;
    font-size: 14px;
}

.history-actions {
    display: flex;
    gap: 10px;
}

@media (max-width: 960px) {
    .hero-grid,
    .guide-grid,
    .history-grid {
        grid-template-columns: 1fr;
    }

    .hero-copy h1 {
        font-size: 32px;
        max-width: none;
    }

    .section-head {
        align-items: start;
        flex-direction: column;
        gap: 12px;
    }
}

@media (max-width: 640px) {
    .home-page {
        padding-bottom: 24px;
    }

    .hero {
        padding: 18px 0 12px;
    }

    .hero-copy {
        padding: 0;
    }

    .hero-copy h1 {
        font-size: 28px;
        line-height: 1.2;
        letter-spacing: -0.02em;
    }

    .lead {
        font-size: 15px;
        line-height: 1.75;
    }

    .hero-actions,
    .history-actions {
        flex-direction: column;
    }

    .hero-actions :deep(.el-button),
    .history-actions :deep(.el-button),
    .guide-link-button {
        width: 100%;
        margin-left: 0;
    }

    .hero-points {
        gap: 8px;
        font-size: 14px;
    }

    .panel-header {
        flex-direction: column;
        align-items: start;
        gap: 8px;
        margin-bottom: 14px;
    }

    .pipeline-item {
        grid-template-columns: 44px 1fr;
        gap: 12px;
    }

    .hero-panel::after {
        width: 120px;
        height: 120px;
        inset: auto -24px -42px auto;
    }

    .step {
        width: 44px;
        height: 44px;
        border-radius: 14px;
        font-size: 13px;
    }

    .pipeline-item h3,
    .guide-card h3 {
        font-size: 18px;
    }

    .quick-guide,
    .history-preview {
        padding: 8px 0 14px;
    }

    .section-head h2 {
        font-size: 24px;
    }

    .guide-grid,
    .history-grid {
        gap: 12px;
    }

    .platform-list a {
        width: 100%;
    }

    .history-card-head {
        flex-direction: column;
        align-items: start;
        margin-bottom: 12px;
    }

    .history-stats {
        flex-direction: column;
        gap: 6px;
        margin-bottom: 14px;
    }
}

@media (max-width: 420px) {
    .hero-copy h1 {
        font-size: 24px;
    }

    .lead,
    .guide-card p,
    .guide-card li,
    .pipeline-item p {
        font-size: 14px;
    }

    .section-head h2 {
        font-size: 22px;
    }

    .pipeline-item {
        grid-template-columns: 1fr;
        gap: 10px;
    }

    .pipeline-item > div {
        min-width: 0;
    }
}
</style>
