import { Router } from 'express';
import dictionaryController from '../controllers/dictionaryController.js';

const router = Router();

/**
 * GET /api/dictionaries
 * 获取词库列表
 */
router.get('/', dictionaryController.listDictionaries);

/**
 * POST /api/dictionaries
 * 生成词库
 */
router.post('/', dictionaryController.generateDictionary);

/**
 * GET /api/dictionaries/:id
 * 获取词库详情
 */
router.get('/:id', dictionaryController.getDictionary);

/**
 * GET /api/dictionaries/:id/stats
 * 获取词库统计信息
 */
router.get('/:id/stats', dictionaryController.getDictionaryStats);

/**
 * GET /api/dictionaries/:id/download
 * 下载词库
 */
router.get('/:id/download', dictionaryController.downloadDictionary);

/**
 * DELETE /api/dictionaries/:id
 * 删除词库
 */
router.delete('/:id', dictionaryController.deleteDictionary);

export default router;
