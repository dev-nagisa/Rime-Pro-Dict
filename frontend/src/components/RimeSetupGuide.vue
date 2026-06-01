<template>
    <section class="card wizard-card">
        <div class="wizard-head">
            <div>
                <p class="eyebrow">Rime 配置向导</p>
                <h2>先把输入法调顺，再导入你的专业词典</h2>
            </div>
            <el-tag type="warning">自动识别：{{ activePlatform.shortLabel }}</el-tag>
        </div>

        <p class="lead">
            这个向导适合第一次配置 Rime 的用户。它会先引导你安装发行版，再把默认方案切到简体中文，并尽量把候选词调成横向展示。最后你再回到生成页导入自己的词典喵。
        </p>

        <div class="platform-switch">
            <button
                v-for="platform in RIME_PLATFORM_GUIDES"
                :key="platform.value"
                type="button"
                class="platform-button"
                :class="{ active: selectedPlatform === platform.value }"
                @click="selectedPlatform = platform.value"
            >
                <strong>{{ platform.shortLabel }}</strong>
                <span>{{ platform.releaseName }}</span>
            </button>
        </div>

        <div v-if="selectedPlatform === 'linux'" class="linux-switch">
            <span>Linux 前端</span>
            <el-radio-group v-model="selectedLinuxFrontend" size="small">
                <el-radio-button label="fcitx5">Fcitx5</el-radio-button>
                <el-radio-button label="ibus">IBus</el-radio-button>
            </el-radio-group>
        </div>

        <div class="step-grid">
            <article class="step-card">
                <span class="step-index">01</span>
                <h3>下载安装发行版</h3>
                <p>{{ activePlatform.releaseName }} 是你当前系统最常见的 Rime 发行包。先装好它，再回来做下面配置。</p>
                <div class="step-actions">
                    <a :href="activePlatform.downloadUrl" target="_blank" rel="noreferrer" class="download-link">
                        {{ activePlatform.downloadLabel }}
                    </a>
                    <el-button plain @click="copyText(activePlatform.userDir, 'Rime 用户目录已复制')">复制用户目录</el-button>
                </div>
                <p class="step-note">推荐用户目录：{{ activePlatform.userDir }}</p>
            </article>

            <article class="step-card">
                <span class="step-index">02</span>
                <h3>下载并运行一键脚本</h3>
                <p>浏览器不能直接改你本机的输入法目录，所以这里提供脚本。下载后运行一次，就会自动写入推荐配置，并先备份同名旧文件。</p>
                <div class="step-actions">
                    <el-button type="primary" @click="downloadScript">下载一键配置脚本</el-button>
                    <el-button @click="copyText(activePlatform.runCommand, '运行命令已复制')">复制运行命令</el-button>
                </div>
                <pre class="command-block">{{ activePlatform.runCommand }}</pre>
            </article>
        </div>

        <div class="notes-card">
            <h3>脚本会帮你做什么</h3>
            <ul>
                <li v-for="note in activePlatform.notes" :key="note">{{ note }}</li>
            </ul>
            <p class="redeploy-alert">
                重点提醒：不只是第一次配置。以后每次你修改 `custom.yaml`、增加新的 `*.dict.yaml`、替换旧词库，Rime 都要重新部署一次，不然新内容不会生效。
            </p>
            <p v-if="selectedPlatform === 'linux'" class="step-note">
                Linux 说明：根据 Rime 官方定制方式，Linux 前端和桌面环境差异较大。脚本会优先把方案切到简体中文并补上常用拼写规则，但横向候选词与外观细节仍可能受到 fcitx5 / ibus 前端或主题限制喵。
            </p>
            <p class="step-note">
                开发参考：当前推荐配置参考了开发机里的 `default.custom.yaml`、`luna_pinyin_simp.custom.yaml` 和 `squirrel.custom.yaml`，再结合官方定制方式整理而成。
            </p>
        </div>

        <div class="files-card">
            <div class="files-head">
                <div>
                    <h3>本次会写入这些配置文件</h3>
                    <p>你可以先看清楚脚本要写什么，再决定是否运行。</p>
                </div>
                <el-button plain @click="copyText(scriptContent, '脚本内容已复制')">复制脚本全文</el-button>
            </div>

            <div class="file-grid">
                <article v-for="file in setupFiles" :key="file.fileName" class="file-card">
                    <div class="file-card-head">
                        <strong>{{ file.fileName }}</strong>
                        <span>{{ file.description }}</span>
                    </div>
                    <pre>{{ file.content }}</pre>
                </article>
            </div>
        </div>

        <div class="import-card">
            <div>
                <p class="eyebrow">最后一步</p>
                <h3>确认 Rime 能正常打字后，再导入你的自定义词典</h3>
                <ul>
                    <li>先运行上面的脚本，并确认已经重新部署一次 Rime。</li>
                    <li>试着输入几次，确认已经切到简体中文方案，候选词显示正常。</li>
                    <li>然后回到“生成词典”页面，生成并下载你的词典 ZIP。</li>
                    <li>把生成出来的 `*.dict.yaml` 和 `*.custom.yaml` 复制进同一个 Rime 用户目录，再重新部署一次。</li>
                    <li>以后只要你继续加词、换词库或改配置，也都要重复“复制文件 + 重新部署”这一步。</li>
                </ul>
            </div>
            <div class="step-actions">
                <el-button type="primary" @click="goToUpload">去生成词典</el-button>
                <el-button plain @click="copyText(activePlatform.userDir, '导入目录已复制')">再次复制用户目录</el-button>
            </div>
        </div>
    </section>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { ElMessage } from 'element-plus';
import { useRouter } from 'vue-router';
import { downloadBlob } from '@/utils/file';
import {
    detectRimeGuidePlatform,
    getRimeSetupFiles,
    getRimeSetupScript,
    type LinuxFrontend,
    type RimeGuidePlatform,
    RIME_PLATFORM_GUIDES,
} from '@/utils/rimeSetup';

const router = useRouter();
const detectedPlatform = detectRimeGuidePlatform(typeof navigator !== 'undefined' ? navigator.userAgent : 'macOS');
const selectedPlatform = ref<RimeGuidePlatform>(detectedPlatform);
const selectedLinuxFrontend = ref<LinuxFrontend>('fcitx5');

// 当前选中的平台信息。
const activePlatform = computed(() => {
    return RIME_PLATFORM_GUIDES.find(item => item.value === selectedPlatform.value) ?? RIME_PLATFORM_GUIDES[0];
});

// 根据平台和 Linux 前端生成推荐配置文件。
const setupFiles = computed(() => {
    return getRimeSetupFiles(selectedPlatform.value, selectedLinuxFrontend.value);
});

// 生成一键脚本内容，供下载或复制。
const scriptContent = computed(() => {
    return getRimeSetupScript(selectedPlatform.value, selectedLinuxFrontend.value);
});

// 下载一键配置脚本。
const downloadScript = (): void => {
    const mimeType = selectedPlatform.value === 'windows' ? 'text/plain;charset=utf-8' : 'application/x-sh;charset=utf-8';
    downloadBlob(new Blob([scriptContent.value], { type: mimeType }), activePlatform.value.scriptFileName);
    ElMessage.success('一键配置脚本已开始下载');
};

// 复制文字到剪贴板，减少用户手动抄写命令。
const copyText = async (value: string, successMessage: string): Promise<void> => {
    try {
        await navigator.clipboard.writeText(value);
        ElMessage.success(successMessage);
    } catch (error) {
        console.error('复制失败:', error);
        ElMessage.error('复制失败，请手动复制');
    }
};

// 跳回生成页，衔接导入自定义词典的主流程。
const goToUpload = (): void => {
    router.push('/upload');
};
</script>

<style scoped>
.wizard-card {
    display: grid;
    gap: 18px;
    background:
        radial-gradient(circle at top right, rgba(214, 150, 50, 0.12), transparent 34%),
        linear-gradient(180deg, rgba(255, 252, 245, 0.98), rgba(255, 246, 228, 0.98));
}

.wizard-head {
    display: flex;
    justify-content: space-between;
    gap: 16px;
    align-items: start;
}

.wizard-head h2 {
    margin-top: 6px;
}

.eyebrow {
    margin-bottom: 8px;
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: var(--accent-strong);
}

.lead {
    color: var(--ink-soft);
    line-height: 1.9;
}

.platform-switch {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 10px;
}

.platform-button {
    border: 1px solid rgba(169, 106, 17, 0.16);
    background: rgba(255, 253, 249, 0.95);
    border-radius: 18px;
    padding: 14px;
    text-align: left;
    cursor: pointer;
    transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
}

.platform-button strong {
    display: block;
    margin-bottom: 6px;
    color: var(--ink-strong);
    font-size: 18px;
}

.platform-button span {
    color: var(--ink-soft);
}

.platform-button.active {
    border-color: rgba(169, 106, 17, 0.4);
    box-shadow: 0 14px 26px -20px rgba(81, 47, 10, 0.45);
    transform: translateY(-1px);
}

.linux-switch {
    display: flex;
    justify-content: space-between;
    gap: 16px;
    align-items: center;
    padding: 12px 16px;
    border-radius: 16px;
    background: rgba(255, 250, 241, 0.95);
}

.step-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 14px;
}

.step-card,
.notes-card,
.files-card,
.import-card {
    border: 1px solid rgba(169, 106, 17, 0.12);
    border-radius: 24px;
    background: rgba(255, 253, 248, 0.98);
    padding: 20px;
}

.step-index {
    display: inline-flex;
    width: 40px;
    height: 40px;
    align-items: center;
    justify-content: center;
    border-radius: 14px;
    margin-bottom: 12px;
    background: linear-gradient(135deg, #dca94a, #bf7620);
    color: #fff;
    font-weight: 700;
}

.step-card h3,
.notes-card h3,
.files-card h3,
.import-card h3 {
    margin-bottom: 10px;
}

.step-card p,
.notes-card li,
.step-note,
.files-head p,
.import-card li {
    color: var(--ink-soft);
    line-height: 1.8;
}

.redeploy-alert {
    margin-top: 14px;
    padding: 12px 14px;
    border-radius: 14px;
    background: rgba(201, 118, 17, 0.12);
    color: var(--ink-strong);
    line-height: 1.8;
}

.step-actions {
    display: flex;
    gap: 10px;
    flex-wrap: wrap;
    margin-top: 14px;
    align-items: stretch;
}

.step-actions :deep(.el-button) {
    min-height: 42px;
    margin-left: 0;
}

.download-link {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-height: 42px;
    padding: 0 18px;
    border-radius: 12px;
    background: var(--accent-strong);
    color: #fff;
    text-decoration: none;
    font-weight: 600;
    line-height: 1;
    box-sizing: border-box;
}

.command-block,
.file-card pre {
    margin-top: 12px;
    padding: 14px;
    border-radius: 16px;
    background: #2b2115;
    color: #f7ead6;
    overflow-x: auto;
    white-space: pre-wrap;
    word-break: break-word;
    line-height: 1.7;
    font-size: 13px;
}

.notes-card ul,
.import-card ul {
    padding-left: 20px;
}

.files-head {
    display: flex;
    justify-content: space-between;
    gap: 16px;
    align-items: start;
    margin-bottom: 14px;
}

.file-grid {
    display: grid;
    gap: 12px;
}

.file-card {
    border-radius: 18px;
    background: rgba(255, 248, 233, 0.82);
    padding: 16px;
}

.file-card-head {
    display: grid;
    gap: 6px;
}

.file-card-head span {
    color: var(--ink-soft);
    line-height: 1.7;
}

.import-card {
    display: flex;
    justify-content: space-between;
    gap: 18px;
    align-items: end;
}

@media (max-width: 1024px) {
    .step-grid {
        grid-template-columns: 1fr;
    }

    .import-card,
    .files-head,
    .wizard-head,
    .linux-switch {
        grid-template-columns: 1fr;
        flex-direction: column;
        align-items: start;
    }
}

@media (max-width: 720px) {
    .wizard-card {
        gap: 14px;
    }

    .wizard-head h2 {
        font-size: 24px;
        line-height: 1.25;
    }

    .lead {
        font-size: 15px;
        line-height: 1.75;
    }

    .platform-switch {
        grid-template-columns: 1fr;
    }

    .platform-button {
        padding: 12px;
    }

    .platform-button strong {
        font-size: 16px;
    }

    .linux-switch {
        padding: 12px;
    }

    .step-card,
    .notes-card,
    .files-card,
    .import-card {
        padding: 16px;
        border-radius: 18px;
    }

    .step-actions {
        flex-direction: column;
        align-items: stretch;
    }

    .step-actions :deep(.el-button),
    .download-link {
        width: 100%;
    }

    .files-head {
        margin-bottom: 10px;
    }

    .file-card {
        padding: 14px;
    }

    .command-block,
    .file-card pre {
        margin-top: 10px;
        padding: 12px;
        font-size: 12px;
    }

    .import-card {
        gap: 14px;
    }
}

@media (max-width: 480px) {
    .wizard-head {
        gap: 12px;
    }

    .wizard-head h2 {
        font-size: 21px;
    }

    .eyebrow {
        letter-spacing: 0.12em;
    }

    .lead,
    .step-card p,
    .notes-card li,
    .step-note,
    .files-head p,
    .import-card li,
    .redeploy-alert {
        font-size: 14px;
        line-height: 1.7;
    }

    .step-index {
        width: 36px;
        height: 36px;
        border-radius: 12px;
        margin-bottom: 10px;
    }
}
</style>
