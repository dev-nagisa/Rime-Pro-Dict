<template>
    <div id="app">
        <el-config-provider :locale="zhCn">
            <NavBar />
            <router-view />
        </el-config-provider>
    </div>
</template>

<script setup lang="ts">
import NavBar from '@/components/NavBar.vue';
import zhCn from 'element-plus/dist/locale/zh-cn.mjs';
</script>

<style>
* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}

html,
body,
#app {
    min-height: 100%;
}

body {
    background:
        radial-gradient(circle at top left, rgba(223, 164, 94, 0.16), transparent 28%),
        radial-gradient(circle at 80% 10%, rgba(27, 94, 32, 0.12), transparent 24%),
        linear-gradient(180deg, #fffaf1 0%, #f6efe2 100%);
}

#app {
    font-family:
        'Avenir Next', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Helvetica Neue', Helvetica, Arial,
        sans-serif;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    min-height: 100vh;
    color: var(--ink-strong);
}
</style>
