<template>
    <div class="upload-page">
        <div class="container upload-layout">
            <section class="builder card">
                <div class="section-heading">
                    <p class="eyebrow">本地生成，不上传文件</p>
                    <h1>生成你的专用输入法词库</h1>
                    <p>
                        这里适合放医生常用术语、药品名、疾病名、检查项目等词表。看不懂复杂设置时，保持默认即可。
                    </p>
                </div>

                <el-form label-position="top" class="builder-form">
                    <div class="card soft-card example-card">
                        <div class="example-head">
                            <div>
                                <h2>先试用现成示例也可以</h2>
                                <p>如果你手边还没有准备好词表，可以直接载入下面的专业示例文件。</p>
                            </div>
                        </div>
                        <div class="example-grid">
                            <button
                                v-for="example in EXAMPLE_SOURCES"
                                :key="example.id"
                                type="button"
                                class="example-item"
                                @click="loadExampleSource(example.id)"
                            >
                                <strong>{{ example.title }}</strong>
                                <span>{{ example.description }}</span>
                            </button>
                        </div>
                    </div>

                    <el-form-item label="1. 选择源文件">
                        <el-upload
                            class="upload-dragger"
                            drag
                            :auto-upload="false"
                            :show-file-list="false"
                            :limit="1"
                            :accept="'.txt,.csv,.xlsx,.xls'"
                            @change="handleFileChange"
                        >
                            <el-icon class="upload-icon"><UploadFilled /></el-icon>
                            <div class="el-upload__text">把文件拖到这里，或点击选择文件</div>
                            <template #tip>
                                <div class="el-upload__tip">支持 txt、csv、xlsx、xls；所有解析均在浏览器内完成。</div>
                            </template>
                        </el-upload>
                    </el-form-item>

                    <div v-if="sourceFile" class="source-file card soft-card">
                        <div>
                            <h3>{{ sourceFile.name }}</h3>
                            <p>{{ formatFileSize(sourceFile.size) }} · {{ sourceFile.type || '按扩展名解析' }}</p>
                        </div>
                        <el-button link type="danger" @click="clearFile">移除</el-button>
                    </div>

                    <div class="form-grid">
                        <el-form-item label="2. 词典显示名称">
                            <el-input v-model="generateOptions.dictionaryName" maxlength="60" show-word-limit />
                        </el-form-item>

                        <el-form-item label="3. 目标输入方案">
                            <el-select v-model="generateOptions.schemaPreset" @change="handleSchemaPresetChange">
                                <el-option
                                    v-for="schema in SCHEMA_PRESETS"
                                    :key="schema.preset"
                                    :label="schema.label"
                                    :value="schema.preset"
                                />
                            </el-select>
                        </el-form-item>
                    </div>

                    <div class="card soft-card schema-help-card">
                        <h2>目标输入方案怎么选</h2>
                        <p>
                            这个选项决定工具帮你生成哪个导入补丁文件。大多数人只要按自己电脑系统选择，不需要理解技术名词。
                        </p>
                        <ul class="schema-help-list">
                            <li><strong>刚从官网装好，想直接用全拼：</strong>优先试“朙月拼音”或“朙月拼音（简化字）”</li>
                            <li><strong>想打整句更顺一些：</strong>可以试“语句流输入”</li>
                            <li><strong>已经在用双拼：</strong>从“小鹤双拼、微软双拼、自然码双拼、智能 ABC 双拼”里选同名方案</li>
                            <li><strong>只知道自己装的是鼠须管或小狼毫：</strong>鼠须管、小狼毫是程序名，不是方案名；现在下拉框里已经内置了几种官方常见方案，可以直接选</li>
                            <li><strong>你已经有别人帮你配好的方案名：</strong>选“自定义方案”，再填对方给你的 schema id</li>
                        </ul>
                        <p class="schema-help-note">
                            当前选择：<strong>{{ activeSchemaOption.label }}</strong>
                            <span v-if="activeSchemaOption.schemaId">（补丁文件会生成成 {{ activeSchemaOption.schemaId }}.custom.yaml）</span>
                        </p>
                        <p class="schema-help-note">{{ activeSchemaOption.description }}</p>
                        <p class="schema-help-note">简拼说明：首字母和声母简拼是否可用，取决于目标方案的拼写规则。这个工具现在会把简拼规则写进补丁文件，不再错误地把简拼当成主词典编码。</p>
                    </div>

                    <el-form-item v-if="generateOptions.schemaPreset === 'custom'" label="自定义 schema id">
                        <el-input
                            v-model="generateOptions.schemaId"
                            placeholder="例如：luna_pinyin_simp"
                            maxlength="80"
                            show-word-limit
                        />
                    </el-form-item>

                    <div class="option-panels">
                        <div class="card soft-card">
                            <h2>解析选项</h2>
                            <div class="option-grid">
                                <el-form-item label="Sheet 索引" v-if="isExcelFile">
                                    <el-input-number v-model="parseOptions.sheetIndex" :min="0" :max="30" />
                                </el-form-item>
                                <el-form-item label="列索引" v-if="isExcelFile || isCsvFile">
                                    <el-input-number v-model="parseOptions.column" :min="0" :max="30" />
                                </el-form-item>
                                <el-form-item label="去除首尾空白">
                                    <el-switch v-model="parseOptions.trimWhitespace" />
                                </el-form-item>
                                <el-form-item label="跳过空行">
                                    <el-switch v-model="parseOptions.skipEmpty" />
                                </el-form-item>
                                <el-form-item label="词汇去重">
                                    <el-switch v-model="parseOptions.deduplicate" />
                                </el-form-item>
                            </div>
                        </div>

                        <div class="card soft-card">
                            <h2>生成选项</h2>
                            <div class="option-grid">
                                <el-form-item label="词典格式">
                                    <el-radio-group v-model="generateOptions.format">
                                        <el-radio label="dict.yaml">标准词典</el-radio>
                                        <el-radio label="user.dict.yaml">用户词典</el-radio>
                                    </el-radio-group>
                                </el-form-item>
                                <el-form-item label="排序策略">
                                    <el-select v-model="generateOptions.sortStrategy">
                                        <el-option label="按权重排序（Rime: by_weight）" value="weight" />
                                        <el-option label="保留原始顺序（Rime: original）" value="original" />
                                        <el-option label="按拼音预排序（头部仍写 original）" value="pinyin" />
                                    </el-select>
                                </el-form-item>
                                <el-form-item label="生成权重">
                                    <el-switch v-model="generateOptions.addWeight" />
                                </el-form-item>
                                <el-form-item label="简拼支持">
                                    <el-switch v-model="generateOptions.multiMatch" />
                                </el-form-item>
                            </div>
                        </div>
                    </div>

                    <div class="actions">
                        <el-button @click="resetForm">重置</el-button>
                        <el-button type="primary" :loading="building" @click="handleBuild">
                            生成并保存到本地历史
                        </el-button>
                    </div>
                </el-form>
            </section>

            <section class="result-panel">
                <div class="card result-card">
                    <div class="section-heading compact">
                        <p class="eyebrow">生成结果</p>
                        <h2>生成结果</h2>
                    </div>

                    <div v-if="!result" class="result-placeholder">
                        生成完成后，这里会展示词条统计、目标方案、文件名以及下载入口。
                    </div>

                    <div v-else class="result-content">
                        <div class="result-main">
                            <div>
                                <p class="label">词典名称</p>
                                <h3>{{ result.dictionaryName }}</h3>
                            </div>
                            <el-tag type="warning">{{ result.schemaId }}</el-tag>
                        </div>

                        <div class="meta-grid">
                            <div>
                                <p class="label">内部名</p>
                                <strong>{{ result.tableName }}</strong>
                            </div>
                            <div>
                                <p class="label">词条数量</p>
                                <strong>{{ result.entryCount }}</strong>
                            </div>
                            <div>
                                <p class="label">唯一词汇</p>
                                <strong>{{ result.uniqueWordCount }}</strong>
                            </div>
                            <div>
                                <p class="label">编码数量</p>
                                <strong>{{ result.statistics.codeCount }}</strong>
                            </div>
                        </div>

                        <div class="file-list">
                            <div class="file-item">
                                <span>{{ result.files.yamlFileName }}</span>
                                <em>输入法主词库</em>
                            </div>
                            <div class="file-item">
                                <span>{{ result.files.patchFileName }}</span>
                                <em>导入补丁文件</em>
                            </div>
                            <div class="file-item">
                                <span>{{ result.files.metadataFileName }}</span>
                                <em>生成记录</em>
                            </div>
                            <div class="file-item">
                                <span>{{ result.files.readmeFileName }}</span>
                                <em>安装说明</em>
                            </div>
                        </div>

                        <div class="download-actions">
                            <el-button @click="downloadYamlNow">下载 .dict.yaml</el-button>
                            <el-button type="primary" plain @click="downloadBundleNow">下载 ZIP 套件</el-button>
                        </div>

                        <div class="preview-table">
                            <div class="preview-head">
                                <span>词条预览</span>
                                <small>主码默认采用无调全拼，简拼由补丁规则负责</small>
                            </div>
                            <div class="preview-row preview-row-head">
                                <span>词汇</span>
                                <span>编码</span>
                                <span>权重</span>
                            </div>
                            <div v-for="line in result.sampleLines" :key="`${line.text}-${line.code}`" class="preview-row">
                                <span>{{ line.text }}</span>
                                <span>{{ line.code }}</span>
                                <span>{{ line.weight }}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { ElMessage } from 'element-plus';
import type {
    BuildDictionaryResult,
    GenerateOptions,
    ParseOptions,
    SchemaPreset,
} from '@/types';
import {
    buildDictionary,
    downloadDictionaryBundle,
    downloadDictionaryYaml,
    saveDictionaryHistory,
} from '@/services/dictionary';
import { formatFileSize } from '@/utils/file';
import { EXAMPLE_SOURCES } from '@/utils/examples';
import { getSchemaIdByPreset, SCHEMA_PRESETS } from '@/utils/schema';

const sourceFile = ref<File | null>(null);
const building = ref(false);
const result = ref<BuildDictionaryResult | null>(null);

const parseOptions = ref<ParseOptions>({
    sheetIndex: 0,
    column: 0,
    skipEmpty: true,
    trimWhitespace: true,
    deduplicate: true,
});

const generateOptions = ref<GenerateOptions>({
    dictionaryName: '',
    format: 'dict.yaml',
    sortStrategy: 'weight',
    addWeight: true,
    multiMatch: true,
    schemaPreset: 'luna_pinyin',
    schemaId: 'luna_pinyin',
});

const isExcelFile = computed(() => sourceFile.value?.name.match(/\.(xlsx|xls)$/i));
const isCsvFile = computed(() => sourceFile.value?.name.match(/\.csv$/i));
// 展示当前方案说明，帮助用户少做判断。
const activeSchemaOption = computed(() => {
    return SCHEMA_PRESETS.find(item => item.preset === generateOptions.value.schemaPreset) ?? SCHEMA_PRESETS[0];
});

// 切换方案预设时同步默认 schema id。
const handleSchemaPresetChange = (preset: SchemaPreset): void => {
    generateOptions.value.schemaId = getSchemaIdByPreset(preset);
};

// 选择源文件。
const handleFileChange = (uploadFile: { raw?: File; name: string }): void => {
    const file = uploadFile.raw;
    if (!file) {
        return;
    }

    sourceFile.value = file;
    result.value = null;
    if (!generateOptions.value.dictionaryName) {
        generateOptions.value.dictionaryName = file.name.replace(/\.[^/.]+$/, '');
    }
};

// 载入内置示例词表，便于直接试用。
const loadExampleSource = async (exampleId: string): Promise<void> => {
    const example = EXAMPLE_SOURCES.find(item => item.id === exampleId);
    if (!example) {
        return;
    }

    try {
        // 通过站点 base 拼出绝对地址，兼容 GitHub Pages 和本地预览。
        const exampleUrl = new URL(`${import.meta.env.BASE_URL}${example.assetPath}`, window.location.origin).toString();
        const response = await fetch(exampleUrl);
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }
        const content = await response.text();
        sourceFile.value = new File([content], example.fileName, { type: 'text/plain' });
        result.value = null;
        generateOptions.value.dictionaryName = example.suggestedDictionaryName;
        ElMessage.success(`已载入示例：${example.title}`);
    } catch (error) {
        console.error('载入示例词表失败:', error);
        ElMessage.error('载入示例词表失败，请稍后重试');
    }
};

// 清空文件。
const clearFile = (): void => {
    sourceFile.value = null;
    result.value = null;
};

// 重置表单。
const resetForm = (): void => {
    sourceFile.value = null;
    result.value = null;
    parseOptions.value = {
        sheetIndex: 0,
        column: 0,
        skipEmpty: true,
        trimWhitespace: true,
        deduplicate: true,
    };
    generateOptions.value = {
        dictionaryName: '',
        format: 'dict.yaml',
        sortStrategy: 'weight',
        addWeight: true,
        multiMatch: true,
        schemaPreset: 'luna_pinyin',
        schemaId: 'luna_pinyin',
    };
};

// 触发本地生成。
const handleBuild = async (): Promise<void> => {
    if (!sourceFile.value) {
        ElMessage.error('请先选择源文件');
        return;
    }

    if (!generateOptions.value.dictionaryName.trim()) {
        ElMessage.error('请填写词典名称');
        return;
    }

    if (!generateOptions.value.schemaId.trim()) {
        ElMessage.error('请填写目标方案 ID');
        return;
    }

    building.value = true;
    try {
        const buffer = await sourceFile.value.arrayBuffer();
        const built = await buildDictionary({
            fileName: sourceFile.value.name,
            mimeType: sourceFile.value.type,
            buffer,
            // 传给 worker 的载荷必须是可结构化克隆的普通对象。
            parseOptions: { ...parseOptions.value },
            generateOptions: {
                ...generateOptions.value,
                dictionaryName: generateOptions.value.dictionaryName.trim(),
                schemaId: generateOptions.value.schemaId.trim(),
            },
        });

        await saveDictionaryHistory(built);
        result.value = built;
        ElMessage.success('词典已生成，并写入本地历史');
    } catch (error) {
        console.error('生成词典失败:', error);
        ElMessage.error(error instanceof Error ? error.message : '生成词典失败');
    } finally {
        building.value = false;
    }
};

// 下载主词典文件。
const downloadYamlNow = async (): Promise<void> => {
    if (!result.value) {
        return;
    }

    await downloadDictionaryYaml(result.value.id);
};

// 下载 ZIP 套件。
const downloadBundleNow = async (): Promise<void> => {
    if (!result.value) {
        return;
    }

    await downloadDictionaryBundle(result.value.id);
};
</script>

<style scoped>
.upload-page {
    padding: 20px 0 40px;
}

.upload-layout {
    display: grid;
    grid-template-columns: minmax(0, 1.2fr) minmax(320px, 0.8fr);
    gap: 16px;
    align-items: start;
}

.section-heading h1,
.section-heading h2 {
    margin-bottom: 10px;
}

.section-heading p {
    line-height: 1.8;
    color: var(--ink-soft);
}

.section-heading.compact h2 {
    font-size: 28px;
}

.eyebrow {
    margin-bottom: 12px;
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: var(--accent-strong);
}

.builder-form {
    margin-top: 18px;
}

.example-card {
    margin-bottom: 16px;
}

.example-head {
    margin-bottom: 12px;
}

.example-head h2 {
    margin-bottom: 6px;
    font-size: 20px;
}

.example-head p {
    color: var(--ink-soft);
}

.example-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
}

.example-item {
    border: 1px solid rgba(154, 52, 18, 0.12);
    background: rgba(255, 253, 247, 0.95);
    border-radius: 14px;
    padding: 12px;
    text-align: left;
    cursor: pointer;
    transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
}

.example-item:hover {
    transform: translateY(-1px);
    border-color: rgba(154, 52, 18, 0.32);
    box-shadow: 0 10px 24px -18px rgba(68, 37, 8, 0.45);
}

.example-item strong {
    display: block;
    margin-bottom: 6px;
    color: var(--ink-strong);
}

.example-item span {
    color: var(--ink-soft);
    line-height: 1.6;
    font-size: 13px;
}

.upload-dragger {
    width: 100%;
}

.upload-icon {
    font-size: 28px;
}

.source-file {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 14px;
}

.source-file h3 {
    margin-bottom: 6px;
}

.source-file p {
    color: var(--ink-soft);
}

.soft-card {
    background: rgba(255, 248, 233, 0.8);
}

.schema-help-card {
    margin-bottom: 16px;
}

.schema-help-card h2 {
    margin-bottom: 8px;
    font-size: 20px;
}

.schema-help-list {
    margin: 10px 0 0;
    padding-left: 18px;
    color: var(--ink-soft);
    line-height: 1.8;
}

.schema-help-note {
    margin-top: 10px;
    color: var(--ink-soft);
    line-height: 1.7;
}

.form-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
}

.option-panels {
    display: grid;
    gap: 12px;
}

.option-panels h2 {
    margin-bottom: 16px;
    font-size: 20px;
}

.option-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
}

.actions {
    display: flex;
    justify-content: flex-end;
    gap: 12px;
    margin-top: 18px;
}

.result-card {
    position: sticky;
    top: 92px;
}

.result-placeholder {
    min-height: 280px;
    display: flex;
    align-items: center;
    justify-content: center;
    text-align: center;
    color: var(--ink-soft);
    line-height: 1.8;
}

.result-content {
    display: grid;
    gap: 14px;
}

.result-main {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    align-items: start;
}

.result-main h3 {
    font-size: 26px;
}

.label {
    font-size: 12px;
    text-transform: uppercase;
    letter-spacing: 0.15em;
    color: var(--accent-strong);
    margin-bottom: 6px;
}

.meta-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
}

.file-list {
    display: grid;
    gap: 8px;
}

.file-item {
    display: flex;
    justify-content: space-between;
    gap: 16px;
    padding-bottom: 10px;
    border-bottom: 1px solid rgba(154, 52, 18, 0.08);
}

.file-item em {
    color: var(--ink-soft);
    font-style: normal;
}

.download-actions {
    display: flex;
    gap: 10px;
}

.preview-table {
    display: grid;
    gap: 6px;
}

.preview-head {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    align-items: baseline;
}

.preview-head small {
    color: var(--ink-soft);
}

.preview-row {
    display: grid;
    grid-template-columns: 1fr 1.2fr 72px;
    gap: 8px;
    padding: 8px 10px;
    border-radius: 12px;
    background: rgba(255, 248, 233, 0.72);
    font-size: 13px;
}

.preview-row-head {
    background: transparent;
    color: var(--ink-soft);
    padding: 0 2px 6px;
}

@media (max-width: 1024px) {
    .upload-layout {
        grid-template-columns: 1fr;
    }

    .result-card {
        position: static;
    }
}

@media (max-width: 720px) {
    .example-grid,
    .form-grid,
    .option-grid,
    .meta-grid {
        grid-template-columns: 1fr;
    }

    .actions,
    .download-actions {
        flex-direction: column;
    }

    .preview-row {
        grid-template-columns: 1fr;
    }
}
</style>
