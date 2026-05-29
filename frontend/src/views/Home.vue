<template>
    <div class="home-page">
        <section class="hero">
            <div class="container hero-grid">
                <div class="hero-copy">
                    <p class="eyebrow">Static • Private • Rime Ready</p>
                    <h1>把术语表直接变成可部署、可下载、可导入的 Rime 词典</h1>
                    <p class="lead">
                        所有解析、拼音生成、词典组装和 ZIP 导出都在浏览器本地完成。你可以把应用部署到 GitHub
                        Pages，也可以直接在本地打开使用。
                    </p>
                    <div class="hero-actions">
                        <el-button type="primary" size="large" @click="goToUpload">
                            <el-icon><MagicStick /></el-icon>
                            开始生成
                        </el-button>
                        <el-button size="large" @click="goToHelp">
                            <el-icon><Guide /></el-icon>
                            查看安装说明
                        </el-button>
                    </div>
                    <ul class="hero-points">
                        <li>不上传源文件，适合敏感术语表</li>
                        <li>输出合法 `*.dict.yaml`、`*.custom.yaml` 与 ZIP 套件</li>
                        <li>浏览器本地保留历史记录，刷新后仍可重新下载</li>
                    </ul>
                </div>

                <div class="hero-panel card">
                    <div class="panel-header">
                        <span class="panel-badge">Generation Blueprint</span>
                        <span class="panel-status">Browser-side</span>
                    </div>
                    <div class="pipeline">
                        <div class="pipeline-item">
                            <span class="step">01</span>
                            <div>
                                <h3>导入源文件</h3>
                                <p>支持 `txt / csv / xlsx / xls`，可按列与 sheet 解析。</p>
                            </div>
                        </div>
                        <div class="pipeline-item">
                            <span class="step">02</span>
                            <div>
                                <h3>校正 Rime 规则</h3>
                                <p>主码默认无调全拼，`sort` 只写合法值，补丁文件按目标 schema 生成。</p>
                            </div>
                        </div>
                        <div class="pipeline-item">
                            <span class="step">03</span>
                            <div>
                                <h3>下载或留档</h3>
                                <p>可单独下载词典，也可打包完整 ZIP 并写入本地历史。</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>

        <section class="facts">
            <div class="container facts-grid">
                <article class="fact card">
                    <p class="fact-number">0</p>
                    <p class="fact-label">服务器依赖</p>
                    <p class="fact-copy">默认部署为纯静态站点，不再依赖运行时 API。</p>
                </article>
                <article class="fact card">
                    <p class="fact-number">2</p>
                    <p class="fact-label">下载出口</p>
                    <p class="fact-copy">单文件 `.dict.yaml` 与完整 ZIP 套件同时提供。</p>
                </article>
                <article class="fact card">
                    <p class="fact-number">4</p>
                    <p class="fact-label">标准产物</p>
                    <p class="fact-copy">词典、方案补丁、说明文档、metadata 一次性生成。</p>
                </article>
            </div>
        </section>

        <section class="history-preview">
            <div class="container">
                <div class="section-head">
                    <div>
                        <p class="eyebrow">Local History</p>
                        <h2>最近的本地词典记录</h2>
                    </div>
                    <el-button link @click="goToDictionaries">
                        查看全部
                        <el-icon><ArrowRight /></el-icon>
                    </el-button>
                </div>

                <div v-if="loading" class="empty card">正在读取本地历史…</div>
                <div v-else-if="recentDictionaries.length === 0" class="empty card">
                    还没有本地记录，先去生成第一份词典。
                </div>
                <div v-else class="history-grid">
                    <article v-for="record in recentDictionaries" :key="record.id" class="history-card card">
                        <div class="history-card-head">
                            <div>
                                <h3>{{ record.dictionaryName }}</h3>
                                <p>{{ record.tableName }} · {{ record.schemaId }}</p>
                            </div>
                            <el-tag type="warning">本地</el-tag>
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
    padding-bottom: 56px;
}

.hero {
    padding: 56px 0 24px;
}

.hero-grid {
    display: grid;
    grid-template-columns: minmax(0, 1.2fr) minmax(320px, 0.8fr);
    gap: 28px;
    align-items: stretch;
}

.hero-copy {
    padding: 20px 8px 20px 0;
}

.eyebrow {
    font-size: 12px;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: var(--accent-strong);
    margin-bottom: 14px;
    font-weight: 700;
}

.hero-copy h1 {
    font-size: 52px;
    line-height: 1.02;
    max-width: 11ch;
    margin-bottom: 20px;
    color: var(--ink-strong);
}

.lead {
    max-width: 640px;
    font-size: 18px;
    line-height: 1.8;
    color: var(--ink-soft);
}

.hero-actions {
    display: flex;
    gap: 14px;
    margin: 28px 0 24px;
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

.facts-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 18px;
}

.fact-number {
    font-size: 42px;
    font-weight: 800;
    color: var(--accent-strong);
}

.fact-label {
    font-size: 15px;
    font-weight: 700;
    margin: 4px 0 8px;
}

.fact-copy {
    line-height: 1.7;
    color: var(--ink-soft);
}

.history-preview {
    padding: 24px 0;
}

.section-head {
    display: flex;
    justify-content: space-between;
    align-items: end;
    margin-bottom: 18px;
}

.section-head h2 {
    font-size: 32px;
}

.empty {
    color: var(--ink-soft);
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
    .facts-grid,
    .history-grid {
        grid-template-columns: 1fr;
    }

    .hero-copy h1 {
        font-size: 38px;
        max-width: none;
    }

    .section-head {
        align-items: start;
        flex-direction: column;
        gap: 12px;
    }
}

@media (max-width: 640px) {
    .hero-actions,
    .history-actions {
        flex-direction: column;
    }
}
</style>
