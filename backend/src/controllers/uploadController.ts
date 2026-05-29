import { Request, Response } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs/promises';
import { v4 as uuidv4 } from 'uuid';
import { dictParser } from '../services/dictParser.js';
import { rimeGenerator } from '../services/rimeGenerator.js';

// 配置文件上传
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, path.join(process.cwd(), '../backend/uploads'));
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        const ext = path.extname(file.originalname);
        const name = path.basename(file.originalname, ext);
        cb(null, `${name}-${uniqueSuffix}${ext}`);
    },
});

const upload = multer({
    storage,
    limits: {
        fileSize: 50 * 1024 * 1024, // 50MB
    },
    fileFilter: (req, file, cb) => {
        const allowedTypes = [
            'text/plain',
            'text/csv',
            'application/vnd.ms-excel',
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'application/csv',
        ];

        const allowedExts = ['.txt', '.csv', '.xlsx', '.xls'];

        const ext = path.extname(file.originalname).toLowerCase();

        if (allowedTypes.includes(file.mimetype) || allowedExts.includes(ext)) {
            cb(null, true);
        } else {
            cb(new Error('不支持的文件类型'));
        }
    },
});

/**
 * 上传并解析文档
 */
export const uploadDocument = async (req: Request, res: Response) => {
    try {
        // 使用中间件处理文件上传
        upload.single('file')(req, res, async err => {
            if (err) {
                console.error('文件上传失败:', err);
                return res.status(400).json({
                    success: false,
                    error: err instanceof Error ? err.message : '文件上传失败',
                });
            }

            const file = req.file;
            if (!file) {
                return res.status(400).json({
                    success: false,
                    error: '请上传文件',
                });
            }

            // 获取解析选项
            const options = {
                sheetIndex: req.body.sheetIndex ? parseInt(req.body.sheetIndex) : 0,
                column: req.body.column ? parseInt(req.body.column) : 0,
                skipEmpty: req.body.skipEmpty !== 'false',
                trimWhitespace: req.body.trimWhitespace !== 'false',
                deduplicate: req.body.deduplicate !== 'false',
            };

            // 解析文档
            const parseResult = await dictParser.parseDocument(file.path, file.mimetype, options);

            if (!parseResult.success) {
                // 删除上传的文件
                try {
                    await req?.fs?.unlink(file.path);
                } catch {}

                return res.status(400).json({
                    success: false,
                    error: parseResult.error || '文档解析失败',
                });
            }

            // 生成文件 ID
            const fileId = uuidv4();

            // 返回解析结果
            res.json({
                success: true,
                data: {
                    fileId,
                    fileName: file.originalname,
                    filePath: file.path,
                    fileSize: file.size,
                    mimeType: file.mimetype,
                    entryCount: parseResult.entryCount,
                    sampleEntries: Array.from(parseResult.pinyinMap.entries())
                        .slice(0, 10)
                        .map(([pinyin, words]) => ({
                            pinyin,
                            words,
                        })),
                },
                message: '文档上传并解析成功',
            });
        });
    } catch (error) {
        console.error('上传文档时发生错误:', error);
        res.status(500).json({
            success: false,
            error: '服务器内部错误',
        });
    }
};

/**
 * 上传并生成词库
 */
export const uploadAndGenerate = async (req: Request, res: Response) => {
    try {
        upload.single('file')(req, res, async err => {
            if (err) {
                return res.status(400).json({
                    success: false,
                    error: err instanceof Error ? err.message : '文件上传失败',
                });
            }

            const file = req.file;
            if (!file) {
                return res.status(400).json({
                    success: false,
                    error: '请上传文件',
                });
            }

            // 获取词库名称
            const dictionaryName =
                req.body.dictionaryName || path.basename(file.originalname, path.extname(file.originalname));

            // 获取生成选项
            const generateOptions: any = {
                format: req.body.format || 'dict.yaml',
                sortType: req.body.sortType || 'by_weight',
                addWeight: req.body.addWeight !== 'false',
                weightStrategy: req.body.weightStrategy || 'frequency',
                fixedWeight: req.body.fixedWeight ? parseInt(req.body.fixedWeight) : 100,
                // 多重匹配选项
                multiMatch: req.body.multiMatch === 'true',
            };

            // 如果是更新现有词库，添加现有词库ID
            if (req.body.existingId) {
                generateOptions.existingId = req.body.existingId;
            }

            // 获取解析选项
            const parseOptions = {
                sheetIndex: req.body.sheetIndex ? parseInt(req.body.sheetIndex) : 0,
                column: req.body.column ? parseInt(req.body.column) : 0,
                skipEmpty: req.body.skipEmpty !== 'false',
                trimWhitespace: req.body.trimWhitespace !== 'false',
                deduplicate: req.body.deduplicate !== 'false',
            };

            // 解析文档
            const parseResult = await dictParser.parseDocument(file.path, file.mimetype, parseOptions);

            if (!parseResult.success) {
                return res.status(400).json({
                    success: false,
                    error: parseResult.error || '文档解析失败',
                });
            }

            // 转换为词库条目
            const entries = Array.from(parseResult.pinyinMap.entries()).map(([pinyin, words]) => ({
                pinyin,
                words,
            }));

            // 生成词库（传入词的重复次数）
            const generateResult = await rimeGenerator.generateDictionary(
                entries,
                dictionaryName,
                generateOptions,
                parseResult.wordCounts
            );

            if (!generateResult.success) {
                return res.status(500).json({
                    success: false,
                    error: generateResult.error || '词库生成失败',
                });
            }

            // 生成成功后删除上传的文件
            try {
                await fs.unlink(file.path);
            } catch (deleteError) {
                console.error('删除上传文件失败:', deleteError);
            }

            res.json({
                success: true,
                data: {
                    dictionaryId: generateResult.dictionaryId,
                    fileName: generateResult.fileName,
                    entryCount: generateResult.entryCount,
                    downloadUrl: generateResult.fileUrl,
                    dictionaryName,
                    generateOptions,
                },
                message: '词库生成成功',
            });
        });
    } catch (error) {
        console.error('上传并生成词库时发生错误:', error);
        res.status(500).json({
            success: false,
            error: '服务器内部错误',
        });
    }
};

export default {
    uploadDocument,
    uploadAndGenerate,
};
