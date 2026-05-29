import { createRouter, createWebHashHistory, RouteRecordRaw } from 'vue-router';
import Home from '@/views/Home.vue';
import Upload from '@/views/Upload.vue';
import Dictionaries from '@/views/Dictionaries.vue';
import Help from '@/views/Help.vue';

const routes: RouteRecordRaw[] = [
    {
        path: '/',
        name: 'Home',
        component: Home,
        meta: { title: '首页' },
    },
    {
        path: '/upload',
        name: 'Upload',
        component: Upload,
        meta: { title: '上传文档' },
    },
    {
        path: '/dictionaries',
        name: 'Dictionaries',
        component: Dictionaries,
        meta: { title: '词库管理' },
    },
    {
        path: '/help',
        name: 'Help',
        component: Help,
        meta: { title: '使用帮助' },
    },
];

const router = createRouter({
    history: createWebHashHistory(),
    routes,
});

router.beforeEach((to, _from, next) => {
    // 设置页面标题
    document.title = `${to.meta.title} - Rime Pro Dict`;
    next();
});

export default router;
