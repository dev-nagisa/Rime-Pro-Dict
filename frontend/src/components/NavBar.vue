<template>
    <header class="app-nav">
        <div class="nav-logo">
            <el-link :underline="false" href="#/">
                <span class="logo-text">Rime Pro Dict</span>
            </el-link>
        </div>

        <el-menu
            class="nav-menu desktop-menu"
            :default-active="activeRoute"
            mode="horizontal"
            :ellipsis="false"
            router
        >
            <el-menu-item v-for="item in navItems" :key="item.index" :index="item.index">
                {{ item.label }}
            </el-menu-item>
        </el-menu>

        <div class="nav-right">
            <el-dropdown trigger="click" class="mobile-menu">
                <el-button class="mobile-menu-button" circle>
                    <el-icon><Operation /></el-icon>
                </el-button>
                <template #dropdown>
                    <el-dropdown-menu>
                        <el-dropdown-item
                            v-for="item in navItems"
                            :key="item.index"
                            @click="goTo(item.index)"
                        >
                            {{ item.label }}
                        </el-dropdown-item>
                        <el-dropdown-item divided @click="toggleTheme">
                            {{ isDarkMode ? '切换浅色' : '切换深色' }}
                        </el-dropdown-item>
                    </el-dropdown-menu>
                </template>
            </el-dropdown>

            <el-button link class="theme-toggle" @click="toggleTheme">
                <el-icon v-if="isDarkMode"><Sunny /></el-icon>
                <el-icon v-else><Moon /></el-icon>
            </el-button>
        </div>
    </header>
</template>

<script setup lang="ts">
import { computed, ref, onMounted, onUnmounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';

const route = useRoute();
const router = useRouter();
const activeRoute = computed(() => route.path);
const isDarkMode = ref(false);
let themeMediaQuery: MediaQueryList | null = null;
const navItems = [
    { index: '/', label: '首页' },
    { index: '/upload', label: '生成词典' },
    { index: '/dictionaries', label: '本地历史' },
    { index: '/help', label: '使用帮助' },
];

// 跟随系统主题更新按钮状态。
const handleThemeChange = (event: MediaQueryListEvent): void => {
    isDarkMode.value = event.matches;
};

onMounted(() => {
    // 检查系统主题偏好
    themeMediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    isDarkMode.value = themeMediaQuery.matches;

    // 监听主题变化
    themeMediaQuery.addEventListener('change', handleThemeChange);
});

const toggleTheme = () => {
    isDarkMode.value = !isDarkMode.value;
    document.documentElement.classList.toggle('dark', isDarkMode.value);
};

onUnmounted(() => {
    themeMediaQuery?.removeEventListener('change', handleThemeChange);
});

// 小屏下通过下拉菜单跳转页面。
const goTo = (path: string): void => {
    router.push(path);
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
    justify-content: space-between;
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
    gap: 10px;
}

.nav-menu {
    border-bottom: none;
    flex: 1;
    min-width: 0;
    background: transparent;
}

:deep(.el-menu-item) {
    color: var(--ink-soft);
    font-weight: 600;
    background: transparent;
}

:deep(.el-menu-item.is-active) {
    color: var(--accent-strong);
    background: transparent;
}

:deep(.el-menu--horizontal) {
    background: transparent;
}

:deep(.el-menu--horizontal > .el-menu-item:hover) {
    background: rgba(154, 52, 18, 0.06);
}

.mobile-menu {
    display: none;
}

.mobile-menu-button {
    border-color: rgba(154, 52, 18, 0.14);
    color: var(--ink-strong);
    background: rgba(255, 251, 243, 0.88);
}

@media (max-width: 640px) {
    .app-nav {
        padding: 0 10px;
        min-height: 56px;
    }

    .nav-logo {
        margin-right: 0;
    }

    .logo-text {
        font-size: 15px;
        letter-spacing: 0.05em;
    }

    .desktop-menu,
    .theme-toggle {
        display: none;
    }

    .mobile-menu {
        display: inline-flex;
    }
}

@media (max-width: 420px) {
    .app-nav {
        padding: 0 6px;
    }

    .logo-text {
        font-size: 14px;
    }
}
</style>
