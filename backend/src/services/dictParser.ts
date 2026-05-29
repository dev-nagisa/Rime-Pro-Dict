import * as XLSX from 'xlsx';
import { pinyin } from 'pinyin-pro';
import { v4 as uuidv4 } from 'uuid';
import fs from 'fs/promises';
import path from 'path';

export interface ParseResult {
    success: boolean;
    words: string[];
    pinyinMap: Map<string, string[]>;
    entryCount: number;
    error?: string;
    wordCounts?: Map<string, number>; // 每个词的出现次数（去重关闭时有效）
}

export interface ParseOptions {
    sheetIndex?: number; // Excel 的 sheet 索引
    column?: number; // CSV 的列索引
    skipEmpty?: boolean; // 是否跳过空行
    trimWhitespace?: boolean; // 是否去除空白字符
    deduplicate?: boolean; // 是否去重
}

export class DictParser {
    /**
     * 解析文档
     * @param filePath 文件路径
     * @param mimeType 文件 MIME 类型
     * @param options 解析选项
     */
    async parseDocument(filePath: string, mimeType: string, options: ParseOptions = {}): Promise<ParseResult> {
        try {
            const ext = path.extname(filePath).toLowerCase();

            let words: string[] = [];

            // 根据文件类型选择解析方法
            switch (ext) {
                case '.txt':
                    words = await this.parseTxt(filePath, options);
                    break;
                case '.csv':
                    words = await this.parseCsv(filePath, options);
                    break;
                case '.xlsx':
                case '.xls':
                    words = await this.parseExcel(filePath, options);
                    break;
                default:
                    // 根据 MIME 类型判断
                    if (mimeType.startsWith('text/')) {
                        words = await this.parseTxt(filePath, options);
                    } else if (mimeType.includes('csv')) {
                        words = await this.parseCsv(filePath, options);
                    } else if (mimeType.includes('sheet') || mimeType.includes('excel')) {
                        words = await this.parseExcel(filePath, options);
                    } else {
                        return {
                            success: false,
                            words: [],
                            pinyinMap: new Map(),
                            entryCount: 0,
                            error: '不支持的文件格式',
                            wordCounts: new Map(),
                        };
                    }
            }

            // 应用处理选项
            if (options.trimWhitespace) {
                words = words.map(w => w.trim());
            }

            if (options.skipEmpty) {
                words = words.filter(w => w.length > 0);
            }

            // 统计词的重复次数（在去重前）
            const wordCounts = new Map<string, number>();
            if (!options.deduplicate) {
                words.forEach(word => {
                    wordCounts.set(word, (wordCounts.get(word) || 0) + 1);
                });
            }

            if (options.deduplicate) {
                words = [...new Set(words)];
            }

            // 生成拼音映射
            const pinyinMap = this.generatePinyinMap(words);

            return {
                success: true,
                words,
                pinyinMap,
                entryCount: words.length,
                wordCounts,
            };
        } catch (error) {
            console.error('解析文档失败:', error);
            return {
                success: false,
                words: [],
                pinyinMap: new Map(),
                entryCount: 0,
                error: error instanceof Error ? error.message : '解析文档时发生未知错误',
                wordCounts: new Map(),
            };
        }
    }

    /**
     * 解析纯文本文件
     * @param filePath 文件路径
     * @param options 解析选项
     */
    private async parseTxt(filePath: string, options: ParseOptions): Promise<string[]> {
        const content = await fs.readFile(filePath, 'utf-8');
        const lines = content.split(/\r?\n/);
        return lines;
    }

    /**
     * 解析 CSV 文件
     * @param filePath 文件路径
     * @param options 解析选项
     */
    private async parseCsv(filePath: string, options: ParseOptions): Promise<string[]> {
        const column = options.column ?? 0;
        const workbook = XLSX.readFile(filePath);
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];

        const data = XLSX.utils.sheet_to_json<string[]>(worksheet, { header: 1 });

        // 提取指定列的数据
        return data.map(row => row[column] || '').filter(w => w.length > 0);
    }

    /**
     * 解析 Excel 文件
     * @param filePath 文件路径
     * @param options 解析选项
     */
    private async parseExcel(filePath: string, options: ParseOptions): Promise<string[]> {
        const sheetIndex = options.sheetIndex ?? 0;
        const column = options.column ?? 0;

        const workbook = XLSX.readFile(filePath);
        const sheetName = workbook.SheetNames[sheetIndex];
        const worksheet = workbook.Sheets[sheetName];

        const data = XLSX.utils.sheet_to_json<string[]>(worksheet, { header: 1 });

        // 提取指定列的数据
        return data.map(row => row[column] || '').filter(w => w.length > 0);
    }

    /**
     * 生成拼音映射
     * @param words 词汇列表
     */
    private generatePinyinMap(words: string[]): Map<string, string[]> {
        const pinyinMap = new Map<string, string[]>();

        words.forEach(word => {
            // 按字符逐个处理
            const parts: string[] = [];
            for (const char of word) {
                const isChinese = /[\u4e00-\u9fa5]/.test(char);
                if (isChinese) {
                    // 中文字符生成带音调拼音
                    const pinyinChar = pinyin(char, {
                        toneType: 'symbol',
                        pattern: 'pinyin',
                        v: true,
                    });
                    if (pinyinChar) {
                        parts.push(pinyinChar);
                    }
                } else if (/[a-zA-Z0-9]/.test(char)) {
                    // 英文和数字直接加入（转小写）
                    parts.push(char.toLowerCase());
                }
            }
            // 合并拼音和英文数字，用空格分隔（便于后续处理首字母、声母等）
            const pinyinStr = parts.join(' ');

            // 添加到映射
            if (!pinyinMap.has(pinyinStr)) {
                pinyinMap.set(pinyinStr, []);
            }
            pinyinMap.get(pinyinStr)!.push(word);
        });

        return pinyinMap;
    }

    /**
     * 验证拼音
     * @param word 词汇
     * @param customPinyin 自定义拼音
     */
    validatePinyin(word: string, customPinyin?: string): boolean {
        if (customPinyin) {
            // 验证自定义拼音
            const pinyinResult = pinyin(word, {
                toneType: 'symbol',
                pattern: 'pinyin',
                type: 'array',
                v: true,
            }) as string[];

            const autoPinyin = pinyinResult.join(' ');
            return customPinyin === autoPinyin;
        }

        // 自动生成的拼音不需要验证
        return true;
    }

    /**
     * 格式化拼音（去除声调）
     * @param pinyinStr 带声调的拼音
     */
    formatPinyinWithoutTone(pinyinStr: string): string {
        return pinyin.replace(pinyinStr, {
            toneType: 'none',
            pattern: 'pinyin',
            v: true,
        });
    }

    /**
     * 格式化拼音（使用数字声调）
     * @param pinyinStr 带声调的拼音
     */
    formatPinyinWithNumber(pinyinStr: string): string {
        const toneMap: Record<string, string> = {
            ā: 'a1',
            á: 'a2',
            ǎ: 'a3',
            à: 'a4',
            ō: 'o1',
            ó: 'o2',
            ǒ: 'o3',
            ò: 'o4',
            ē: 'e1',
            é: 'e2',
            ě: 'e3',
            è: 'e4',
            ī: 'i1',
            í: 'i2',
            ǐ: 'i3',
            ì: 'i4',
            ū: 'u1',
            ú: 'u2',
            ǔ: 'u3',
            ù: 'u4',
            ǖ: 'v1',
            ǘ: 'v2',
            ǚ: 'v3',
            ǜ: 'v4',
            ü: 'v',
        };

        let result = pinyinStr;
        for (const [tone, number] of Object.entries(toneMap)) {
            result = result.split(tone).join(number);
        }

        return result;
    }
}

// 单例模式
export const dictParser = new DictParser();
