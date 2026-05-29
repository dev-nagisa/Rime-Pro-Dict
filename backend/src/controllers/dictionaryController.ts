import { Request, Response } from 'express';
import { rimeGenerator } from '../services/rimeGenerator.js';
import { dictParser } from '../services/dictParser.js';
import path from 'path';
import fs from 'fs/promises';
import { v4 as uuidv4 } from 'uuid';

/**
 * 获取词库列表
 */
export const listDictionaries = async (req: Request, res: Response) => {
    try {
        const dictionaries = await rimeGenerator.listDictionaries();

        res.json({
            success: true,
            data: {
                dictionaries,
                total: dictionaries.length,
            },
        });
    } catch (error) {
        console.error('获取词库列表时发生错误:', error);
        res.status(500).json({
            success: false,
            error: '获取词库列表失败',
        });
    }
};

/**
 * 获取词库详情
 */
export const getDictionary = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;

        const dictionaries = await rimeGenerator.listDictionaries();
        const dictionary = dictionaries.find((d: any) => d.id === id);

        if (!dictionary) {
            return res.status(404).json({
                success: false,
                error: '词库不存在',
            });
        }

        res.json({
            success: true,
            data: dictionary,
        });
    } catch (error) {
        console.error('获取词库详情时发生错误:', error);
        res.status(500).json({
            success: false,
            error: '获取词库详情失败',
        });
    }
};

/**
 * 生成词库
 */
export const generateDictionary = async (req: Request, res: Response) => {
    try {
        const { fileId, entries, dictionaryName, options } = req.body;

        if (!entries || !Array.isArray(entries)) {
            return res.status(400).json({
                success: false,
                error: '请提供词库条目',
            });
        }

        if (!dictionaryName || typeof dictionaryName !== 'string') {
            return res.status(400).json({
                success: false,
                error: '请提供词库名称',
            });
        }

        // 生成词库
        const result = await rimeGenerator.generateDictionary(entries, dictionaryName, options || {});

        if (!result.success) {
            return res.status(500).json({
                success: false,
                error: result.error || '词库生成失败',
            });
        }

        res.json({
            success: true,
            data: {
                dictionaryId: result.dictionaryId,
                fileName: result.fileName,
                entryCount: result.entryCount,
                downloadUrl: result.fileUrl,
            },
            message: '词库生成成功',
        });
    } catch (error) {
        console.error('生成词库时发生错误:', error);
        res.status(500).json({
            success: false,
            error: '生成词库失败',
        });
    }
};

/**
 * 下载词库
 */
export const downloadDictionary = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;

        // 获取词库信息
        const dictionaries = await rimeGenerator.listDictionaries();
        const dictionary = dictionaries.find((d: any) => d.id === id);

        if (!dictionary) {
            return res.status(404).json({
                success: false,
                error: '词库不存在',
            });
        }

        // 构建文件路径
        const safeName = dictionary.name.replace(/[^a-zA-Z0-9_-]/g, '_');
        const fileName = `${safeName}.dict.yaml`;
        const filePath = path.join(process.cwd(), '../dist', dictionary.id, fileName);

        // 检查文件是否存在
        try {
            await fs.access(filePath);
        } catch {
            return res.status(404).json({
                success: false,
                error: '词库文件不存在',
            });
        }

        // 发送文件
        res.download(filePath, fileName, err => {
            if (err) {
                console.error('下载文件时发生错误:', err);
                if (!res.headersSent) {
                    res.status(500).json({
                        success: false,
                        error: '下载失败',
                    });
                }
            }
        });
    } catch (error) {
        console.error('下载词库时发生错误:', error);
        res.status(500).json({
            success: false,
            error: '下载失败',
        });
    }
};

/**
 * 删除词库
 */
export const deleteDictionary = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;

        const result = await rimeGenerator.deleteDictionary(id);

        if (!result) {
            return res.status(404).json({
                success: false,
                error: '词库不存在或删除失败',
            });
        }

        res.json({
            success: true,
            message: '词库删除成功',
        });
    } catch (error) {
        console.error('删除词库时发生错误:', error);
        res.status(500).json({
            success: false,
            error: '删除词库失败',
        });
    }
};

/**
 * 获取词库统计信息
 */
export const getDictionaryStats = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;

        const dictionaries = await rimeGenerator.listDictionaries();
        const dictionary = dictionaries.find((d: any) => d.id === id);

        if (!dictionary) {
            return res.status(404).json({
                success: false,
                error: '词库不存在',
            });
        }

        res.json({
            success: true,
            data: {
                dictionaryId: id,
                statistics: dictionary.statistics,
            },
        });
    } catch (error) {
        console.error('获取词库统计信息时发生错误:', error);
        res.status(500).json({
            success: false,
            error: '获取统计信息失败',
        });
    }
};

export default {
    listDictionaries,
    getDictionary,
    generateDictionary,
    downloadDictionary,
    deleteDictionary,
    getDictionaryStats,
};
