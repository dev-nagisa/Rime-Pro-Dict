import express from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import path from 'path';
import { fileURLToPath } from 'url';

// 路由导入
import dictionaryRoutes from './routes/dictionary.js';
import uploadRoutes from './routes/upload.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// 中间件
app.use(
    cors({
        origin:
            process.env.NODE_ENV === 'production'
                ? ['https://your-domain.com']
                : ['http://localhost:5173', 'http://localhost:3000'],
        credentials: true,
    })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 静态文件服务
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));
app.use('/dist', express.static(path.join(__dirname, '../../dist')));

// 请求限流
const limiter = rateLimit({
    windowMs: 60 * 1000, // 1分钟
    max: 100, // 最多100次请求
    message: {
        success: false,
        error: '请求过于频繁，请稍后再试',
    },
    standardHeaders: true,
    legacyHeaders: false,
});

app.use('/api/', limiter);

// 健康检查
app.get('/health', (req, res) => {
    res.json({
        success: true,
        message: 'Rime Pro Dict API is running',
        timestamp: new Date().toISOString(),
    });
});

// API 路由
app.use('/api/dictionaries', dictionaryRoutes);
app.use('/api/upload', uploadRoutes);

// 前端静态文件服务（生产环境）
if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.join(__dirname, '../../frontend/dist')));
    app.get('*', (req, res) => {
        res.sendFile(path.join(__dirname, '../../frontend/dist/index.html'));
    });
}

// 错误处理中间件
app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.error('Error:', err);
    res.status(500).json({
        success: false,
        error: '服务器内部错误',
        message: process.env.NODE_ENV === 'development' ? err.message : undefined,
    });
});

// 404 处理
app.use((req, res) => {
    res.status(404).json({
        success: false,
        error: '请求的资源不存在',
    });
});

app.listen(PORT, () => {
    console.log(`Rime Pro Dict API server is running on port ${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`Upload directory: ${path.join(__dirname, '../uploads')}`);
    console.log(`Dictionary directory: ${path.join(__dirname, '../../dist')}`);
});

export default app;
