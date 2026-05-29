import { Router } from 'express';
import uploadController from '../controllers/uploadController.js';

const router = Router();

/**
 * POST /api/upload/document
 * 上传并解析文档
 */
router.post('/document', uploadController.uploadDocument);

/**
 * POST /api/upload/generate
 * 上传并生成词库
 */
router.post('/generate', uploadController.uploadAndGenerate);

export default router;
