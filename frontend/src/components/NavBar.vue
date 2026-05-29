<template>
    <el-menu :default-active="activeRoute" mode="horizontal" :ellipsis="false" router class="app-nav">
        <div class="nav-logo">
            <el-link :underline="false" href="#/">
                <span class="logo-text">Rime Pro Dict</span>
            </el-link>
        </div>
        <el-menu-item index="/">首页</el-menu-item>
        <el-menu-item index="/upload">生成词典</el-menu-item>
        <el-menu-item index="/dictionaries">本地历史</el-menu-item>
        <el-menu-item index="/help">使用帮助</el-menu-item>
        <div class="nav-right">
            <el-button link @click="toggleTheme">
                <el-icon v-if="isDarkMode"><Sunny /></el-icon>
                <el-icon v-else><Moon /></el-icon>
            </el-button>
        </div>
    </el-menu>
</template>

<script setup lang="ts">
import { computed, ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';

const route = useRoute();
const activeRoute = computed(() => route.path);
const isDarkMode = ref(false);

onMounted(() => {
    // 检查系统主题偏好
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    isDarkMode.value = prefersDark;

    // 监听主题变化
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => {
        isDarkMode.value = e.matches;
    });
});

const toggleTheme = () => {
    isDarkMode.value = !isDarkMode.value;
    document.documentElement.classList.toggle('dark', isDarkMode.value);
};
</script>

<style scoped>
.app-nav {
    position: sticky;
    top: 0;
    z-index: 1000;
    border-bottom: 1px solid rgba(17, 24, 39, 0.08);
    padding: 0 24px;
    min-height: 68px;
    align-items: center;
    display: flex;
    background:
        linear-gradient(120deg, rgba(255, 252, 246, 0.96), rgba(255, 248, 233, 0.88)),
        rgba(255, 255, 255, 0.92);
    backdrop-filter: blur(16px);
}

.nav-logo {
    display: flex;
    align-items: center;
    margin-right: 40px;
}

.logo-text {
    font-size: 18px;
    font-weight: 700;
    letter-spacing: 0.08em;
    color: var(--ink-strong);
    text-transform: uppercase;
}

.nav-right {
    margin-left: auto;
    display: flex;
    align-items: center;
}

.el-menu {
    border-bottom: none;
}

:deep(.el-menu-item) {
    color: var(--ink-soft);
    font-weight: 600;
}

:deep(.el-menu-item.is-active) {
    color: var(--accent-strong);
}
</style>
