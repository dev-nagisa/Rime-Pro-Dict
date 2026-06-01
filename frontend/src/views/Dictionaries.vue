<template>
    <div class="history-page">
        <div class="container">
            <div class="page-head">
                <div>
                    <p class="eyebrow">浏览器已保存的词库</p>
                    <h1>本地词典历史</h1>
                    <p>这些记录保存在当前浏览器里，可用于重新下载词典与 ZIP 套件。</p>
                </div>
                <el-button type="primary" @click="goToUpload">继续生成</el-button>
            </div>

            <div class="controls card">
                <el-input v-model="searchQuery" placeholder="按词典名称、内部名或 schema 搜索" clearable />
            </div>

            <div v-if="loading" class="empty card">正在读取本地历史…</div>
            <div v-else-if="filteredRecords.length === 0" class="empty card">
                当前浏览器还没有词典记录。生成后会自动保存在这里。
            </div>
            <div v-else class="history-grid">
                <article v-for="record in filteredRecords" :key="record.id" class="history-card card">
                    <div class="history-card-head">
                        <div>
                            <h2>{{ record.dictionaryName }}</h2>
                            <p>{{ record.tableName }} · {{ record.schemaId }}</p>
                        </div>
                        <el-tag type="warning">{{ formatDate(record.createdAt) }}</el-tag>
                    </div>

                    <div class="history-metrics">
                        <div>
                            <span class="label">词条</span>
                            <strong>{{ record.entryCount }}</strong>
                        </div>
                        <div>
                            <span class="label">唯一词汇</span>
                            <strong>{{ record.uniqueWordCount }}</strong>
                        </div>
                        <div>
                            <span class="label">编码数</span>
                            <strong>{{ record.statistics.codeCount }}</strong>
                        </div>
                        <div>
                            <span class="label">平均权重</span>
                            <strong>{{ record.statistics.avgWeight }}</strong>
                        </div>
                    </div>

                    <div class="history-file-list">
                        <span>{{ record.files.yamlFileName }}</span>
                        <span>{{ record.files.patchFileName }}</span>
                    </div>

                    <div class="history-actions">
                        <el-button size="small" @click="downloadYamlRecord(record.id)">下载词典</el-button>
                        <el-button size="small" type="primary" plain @click="downloadBundleRecord(record.id)">
                            下载 ZIP
                        </el-button>
                        <el-button size="small" @click="openDetail(record)">详情</el-button>
                        <el-popconfirm title="确定删除这条本地历史吗？" @confirm="deleteRecord(record.id)">
                            <template #reference>
                                <el-button size="small" type="danger" plain>删除</el-button>
                            </template>
                        </el-popconfirm>
                    </div>
                </article>
            </div>
        </div>

        <el-dialog v-model="detailVisible" width="720px" :title="selectedRecord?.dictionaryName">
            <div v-if="selectedRecord" class="detail-content">
                <div class="detail-section">
                    <h3>基础信息</h3>
                    <el-descriptions :column="1" border>
                        <el-descriptions-item label="展示名称">{{ selectedRecord.dictionaryName }}</el-descriptions-item>
                        <el-descriptions-item label="内部名">{{ selectedRecord.tableName }}</el-descriptions-item>
                        <el-descriptions-item label="目标方案">{{ selectedRecord.schemaId }}</el-descriptions-item>
                        <el-descriptions-item label="原始文件">{{ selectedRecord.sourceFileName }}</el-descriptions-item>
                        <el-descriptions-item label="创建时间">{{ formatDate(selectedRecord.createdAt) }}</el-descriptions-item>
                    </el-descriptions>
                </div>

                <div class="detail-section">
                    <h3>热门编码</h3>
                    <el-table :data="selectedRecord.statistics.topCodes" size="small">
                        <el-table-column prop="code" label="编码" />
                        <el-table-column prop="count" label="词条数" width="100" />
                    </el-table>
                </div>

                <div class="detail-section">
                    <h3>词条预览</h3>
                    <el-table :data="selectedRecord.sampleLines" size="small">
                        <el-table-column prop="text" label="词汇" />
                        <el-table-column prop="code" label="编码" />
                        <el-table-column prop="weight" label="权重" width="100" />
                    </el-table>
                </div>
            </div>
        </el-dialog>
    </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import type { DictionaryHistoryRecord } from '@/types';
import {
    downloadDictionaryBundle,
    downloadDictionaryYaml,
    listDictionaryHistory,
    removeDictionaryHistory,
} from '@/services/dictionary';

const router = useRouter();
const loading = ref(false);
const records = ref<DictionaryHistoryRecord[]>([]);
const searchQuery = ref('');
const detailVisible = ref(false);
const selectedRecord = ref<DictionaryHistoryRecord | null>(null);

const filteredRecords = computed(() => {
    const query = searchQuery.value.trim().toLowerCase();
    if (!query) {
        return records.value;
    }

    return records.value.filter(record =>
        [record.dictionaryName, record.tableName, record.schemaId].some(value => value.toLowerCase().includes(query))
    );
});

// 跳转到生成页。
const goToUpload = (): void => {
    router.push('/upload');
};

// 加载本地历史。
const loadRecords = async (): Promise<void> => {
    loading.value = true;
    try {
        records.value = await listDictionaryHistory();
    } catch (error) {
        console.error('加载本地历史失败:', error);
        ElMessage.error(error instanceof Error ? error.message : '加载本地历史失败');
    } finally {
        loading.value = false;
    }
};

// 下载词典文件。
const downloadYamlRecord = async (id: string): Promise<void> => {
    try {
        await downloadDictionaryYaml(id);
        ElMessage.success('词典文件已开始下载');
    } catch (error) {
        console.error('下载词典失败:', error);
        ElMessage.error(error instanceof Error ? error.message : '下载词典失败');
    }
};

// 下载 ZIP。
const downloadBundleRecord = async (id: string): Promise<void> => {
    try {
        await downloadDictionaryBundle(id);
        ElMessage.success('ZIP 套件已开始下载');
    } catch (error) {
        console.error('下载 ZIP 失败:', error);
        ElMessage.error(error instanceof Error ? error.message : '下载 ZIP 失败');
    }
};

// 删除本地历史。
const deleteRecord = async (id: string): Promise<void> => {
    try {
        await removeDictionaryHistory(id);
        ElMessage.success('本地历史已删除');
        await loadRecords();
    } catch (error) {
        console.error('删除本地历史失败:', error);
        ElMessage.error(error instanceof Error ? error.message : '删除本地历史失败');
    }
};

// 打开详情弹窗。
const openDetail = (record: DictionaryHistoryRecord): void => {
    selectedRecord.value = record;
    detailVisible.value = true;
};

// 格式化时间。
const formatDate = (value: string): string => {
    return new Date(value).toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
    });
};

onMounted(() => {
    loadRecords();
});
</script>

<style scoped>
.history-page {
    padding: 20px 0 40px;
}

.page-head {
    display: flex;
    justify-content: space-between;
    gap: 16px;
    align-items: end;
    margin-bottom: 14px;
}

.eyebrow {
    margin-bottom: 12px;
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: var(--accent-strong);
}

.page-head p:last-child {
    color: var(--ink-soft);
    margin-top: 8px;
}

.controls {
    margin-bottom: 14px;
}

.empty {
    color: var(--ink-soft);
}

.history-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 14px;
}

.history-grid > * {
    min-width: 0;
}

.history-card {
    min-width: 0;
}

.history-card-head {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 12px;
    min-width: 0;
}

.history-card-head h2 {
    font-size: 22px;
    margin-bottom: 4px;
    overflow-wrap: anywhere;
}

.history-card-head p {
    color: var(--ink-soft);
    overflow-wrap: anywhere;
}

.history-metrics {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 10px;
    margin-bottom: 14px;
    min-width: 0;
}

.label {
    display: block;
    margin-bottom: 6px;
    font-size: 12px;
    text-transform: uppercase;
    letter-spacing: 0.14em;
    color: var(--accent-strong);
}

.history-file-list {
    display: grid;
    gap: 6px;
    color: var(--ink-soft);
    margin-bottom: 14px;
    overflow-wrap: anywhere;
    min-width: 0;
}

.history-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
}

.detail-content {
    display: grid;
    gap: 18px;
}

.detail-section h3 {
    margin-bottom: 12px;
}

@media (max-width: 960px) {
    .history-grid,
    .history-metrics {
        grid-template-columns: 1fr;
    }
}

@media (max-width: 640px) {
    .page-head {
        flex-direction: column;
        align-items: start;
    }

    .history-grid {
        grid-template-columns: 1fr;
    }

    .history-card-head {
        flex-direction: column;
        align-items: start;
    }

    .history-card-head :deep(.el-tag) {
        max-width: 100%;
    }

    .history-card-head > div {
        min-width: 0;
    }

    .history-actions {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .history-actions :deep(.el-button) {
        width: 100%;
        margin-left: 0;
    }
}

@media (max-width: 420px) {
    .history-page {
        padding: 16px 0 28px;
    }

    .page-head h1 {
        font-size: 28px;
        line-height: 1.2;
    }

    .page-head p:last-child,
    .history-card-head p,
    .history-file-list {
        font-size: 14px;
        line-height: 1.7;
    }

    .history-card-head h2 {
        font-size: 18px;
    }

    .history-card {
        padding: 14px;
    }

    .history-actions {
        grid-template-columns: 1fr;
    }
}
</style>
