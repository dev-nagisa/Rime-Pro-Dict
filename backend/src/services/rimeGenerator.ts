import fs from 'fs/promises';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { pinyin } from 'pinyin-pro';

export interface GenerateOptions {
    format?: 'dict.yaml' | 'user.dict.yaml';
    sortType?: 'by_weight' | 'by_pinyin' | 'by_pinyin_then_weight';
    addWeight?: boolean;
    weightStrategy?: 'random' | 'frequency' | 'fixed';
    fixedWeight?: number;
    multiMatch?: boolean; // 多重匹配开关
    existingId?: string; // 更新现有词库的ID
}

export interface RimeConfig {
    name: string;
    version: string;
    sort: 'by_weight' | 'by_pinyin' | 'by_pinyin_then_weight';
    use_preset_vocabulary: boolean;
    import_tables: string[];
    columns: number;
    comment_format: string;
}

export interface GenerateResult {
    success: boolean;
    dictionaryId: string;
    fileName: string;
    filePath: string;
    entryCount: number;
    fileUrl: string;
    error?: string;
}

export interface DictionaryEntry {
    pinyin: string;
    words: string[];
    weight?: number;
}

export class RimeGenerator {
    private distDir: string;

    constructor(distDir: string = path.join(process.cwd(), '../dist')) {
        this.distDir = distDir;
    }

    /**
     * 生成 Rime 词库文件
     * @param entries 词库条目
     * @param dictionaryName 词库名称
     * @param options 生成选项
     * @param wordCounts 词的重复次数（可选）
     */
    async generateDictionary(
        entries: DictionaryEntry[],
        dictionaryName: string,
        options: GenerateOptions = {},
        wordCounts?: Map<string, number>
    ): Promise<GenerateResult> {
        try {
            // 使用现有ID或创建新ID
            const dictionaryId = options.existingId || uuidv4();
            const outputDir = path.join(this.distDir, dictionaryId);

            // 如果是新词库，创建目录；如果是更新，确保目录存在
            await fs.mkdir(outputDir, { recursive: true });

            // 获取版本号
            let version = '1.0';
            if (options.existingId) {
                const existingVersion = await this.getExistingVersion(dictionaryId);
                version = this.incrementVersion(existingVersion);
            }

            // 处理选项
            const format = options.format || 'dict.yaml';
            const sortType = options.sortType || 'by_weight';
            const addWeight = options.addWeight ?? true;

            // 为条目添加权重（传入词的重复次数）
            if (addWeight) {
                entries = this.addWeights(entries, options, wordCounts);
            }

            // 排序条目
            entries = this.sortEntries(entries, sortType);

            // 生成词库文件名
            // 如果包含中文，先转换为不带声调的拼音
            const pinyinName = this.convertChineseToPinyin(dictionaryName);
            // 然后将非字母数字和下划线短横线的字符替换为下划线
            const safeName = pinyinName.replace(/[^a-zA-Z0-9_-]/g, '_');
            const fileName = `${safeName}${format === 'user.dict.yaml' ? '.user' : ''}.dict.yaml`;
            const filePath = path.join(outputDir, fileName);

            // 生成 YAML 内容
            const yamlContent = this.generateYamlContent(entries, safeName, sortType, options, version);

            // 写入文件
            await fs.writeFile(filePath, yamlContent, 'utf-8');

            // 生成元数据文件
            await this.generateMetadata(outputDir, dictionaryId, dictionaryName, entries, format, version);

            // 生成配置文件
            await this.generateConfigFile(outputDir, safeName);

            // 生成说明文件
            await this.generateReadme(outputDir, dictionaryName, version);

            return {
                success: true,
                dictionaryId,
                fileName,
                filePath,
                entryCount: entries.length,
                fileUrl: `/dist/${dictionaryId}/${fileName}`,
            };
        } catch (error) {
            console.error('生成词库失败:', error);
            return {
                success: false,
                dictionaryId: '',
                fileName: '',
                filePath: '',
                entryCount: 0,
                fileUrl: '',
                error: error instanceof Error ? error.message : '生成词库时发生未知错误',
            };
        }
    }

    /**
     * 获取现有词库的版本号
     */
    private async getExistingVersion(dictionaryId: string): Promise<string> {
        try {
            const metadataPath = path.join(this.distDir, dictionaryId, 'metadata.json');
            const metadataContent = await fs.readFile(metadataPath, 'utf-8');
            const metadata = JSON.parse(metadataContent);
            return metadata.version || '1.0';
        } catch {
            return '1.0';
        }
    }

    /**
     * 递增版本号
     */
    private incrementVersion(version: string): string {
        const parts = version.split('.');
        if (parts.length >= 1) {
            const minor = parseInt(parts[1] || '0') + 1;
            return `${parts[0]}.${minor}`;
        }
        return '1.1';
    }
    /**
     * 为条目添加权重
     * 权重根据词的出现次数，最大500
     */
    private addWeights(
        entries: DictionaryEntry[],
        options: GenerateOptions,
        wordCounts?: Map<string, number>
    ): DictionaryEntry[] {
        if (!options.addWeight) {
            return entries;
        }

        return entries.map(entry => {
            let weight = 1000; // 默认权重

            // 根据词的出现次数计算权重
            if (wordCounts && wordCounts.size > 0) {
                let maxCount = 1;
                entry.words.forEach(word => {
                    const count = wordCounts.get(word) || 1;
                    maxCount = Math.max(maxCount, count);
                });
                // 出现次数越多权重越高，最大9999
                weight = Math.min(9999, 1000 + maxCount * 100);
            }

            return { ...entry, weight };
        });
    }

    /**
     * 排序条目
     * @param entries 词库条目
     * @param sortType 排序类型
     */
    private sortEntries(entries: DictionaryEntry[], sortType: string): DictionaryEntry[] {
        const sorted = [...entries];

        switch (sortType) {
            case 'by_weight':
                return sorted.sort((a, b) => (b.weight || 0) - (a.weight || 0));
            case 'by_pinyin':
                return sorted.sort((a, b) => a.pinyin.localeCompare(b.pinyin));
            case 'by_pinyin_then_weight':
                return sorted.sort((a, b) => {
                    const pinyinCompare = a.pinyin.localeCompare(b.pinyin);
                    if (pinyinCompare !== 0) {
                        return pinyinCompare;
                    }
                    return (b.weight || 0) - (a.weight || 0);
                });
            default:
                return sorted;
        }
    }

    /**
     * 将中文名称转换为拼音（不带声调，空格分隔）
     * @param name 中文名称
     * @returns 拼音名称，如 "yi yao shu yu"
     */
    private convertChineseToPinyin(name: string): string {
        // 检查是否包含中文字符
        const hasChinese = /[\u4e00-\u9fa5]/.test(name);
        if (!hasChinese) {
            return name;
        }

        // 将每个字符转换为拼音
        const pinyinParts: string[] = [];
        for (const char of name) {
            if (/[\u4e00-\u9fa5]/.test(char)) {
                const py = pinyin(char, { toneType: 'none', v: true });
                if (py) {
                    pinyinParts.push(py);
                }
            } else {
                // 非中文字符保留
                pinyinParts.push(char);
            }
        }

        return pinyinParts.join(' ');
    }

    /**
     * 生成不带声调的拼音
     * @param pinyin 带声调的拼音，如 "rén gōng zhì néng"
     * @returns 不带声调的拼音，如 "ren gong zhi neng"
     */
    private removeTone(pinyin: string): string {
        const toneMap: Record<string, string> = {
            ā: 'a',
            á: 'a',
            ǎ: 'a',
            à: 'a',
            ō: 'o',
            ó: 'o',
            ǒ: 'o',
            ò: 'o',
            ē: 'e',
            é: 'e',
            ě: 'e',
            è: 'e',
            ī: 'i',
            í: 'i',
            ǐ: 'i',
            ì: 'i',
            ū: 'u',
            ú: 'u',
            ǔ: 'u',
            ù: 'u',
            ǖ: 'ue',
            ǘ: 'ue',
            ǚ: 'ue',
            ǜ: 'ue',
            ü: 'v',
        };
        let result = pinyin;
        for (const [tone, none] of Object.entries(toneMap)) {
            result = result.split(tone).join(none);
        }
        return result;
    }

    /**
     * 生成声母缩写（保留声母，去掉韵母）
     * 例如："chong jian" -> "ch j"
     */
    private getInitialAbbreviation(pinyin: string): string {
        return pinyin
            .split(' ')
            .map(syllable => {
                // 匹配声母：b, p, m, f, d, t, n, l, g, k, h, j, q, x, zh, ch, sh, r, z, c, s, y, w
                const initialMatch = syllable.match(/^(zh|ch|sh|b|p|m|f|d|t|n|l|g|k|h|j|q|x|r|z|c|s|y|w)?/);
                if (initialMatch && initialMatch[0]) {
                    return initialMatch[0];
                }
                return '';
            })
            .filter(s => s.length > 0)
            .join(' ');
    }

    /**
     * 生成首字母缩写
     */
    private getInitials(pinyin: string): string {
        return pinyin
            .split(' ')
            .map(s => s.charAt(0))
            .join('');
    }

    /**
     * 获取英文词首缩写（每个单词的首字母）
     */
    private getWordInitials(word: string): string {
        return word
            .split(/\s+/)
            .map(w => w.charAt(0))
            .join('');
    }

    /**
     * 生成 YAML 内容
     * 权重规则：根据词的出现次数确定基础权重（最大500），根据匹配度递减（最低1）
     */
    private generateYamlContent(
        entries: DictionaryEntry[],
        safeName: string,
        sortType: string,
        options: GenerateOptions = {},
        version: string = '1.0'
    ): string {
        const header = `---
name: ${safeName}
version: "${version}"
sort: ${sortType}
...
`;

        const multiMatch = options.multiMatch ?? false;
        const entryLines: string[] = [];

        entries.forEach(entry => {
            // 基础权重根据词的出现次数，最大9999
            const baseWeight = Math.min(9999, entry.weight || 1000);

            entry.words.forEach(word => {
                const hasPinyin = entry.pinyin.trim().length > 0;

                if (!hasPinyin) {
                    // 纯英文：原样(基础权重) -> 全小写(基础权重*0.8) -> 全大写(基础权重*0.6) -> 词首缩写(基础权重*0.4)
                    // 1. 原样
                    entryLines.push(`${word}\t${baseWeight}`);

                    if (multiMatch) {
                        const lowerWord = word.toLowerCase();
                        const upperWord = word.toUpperCase();
                        const initials = this.getWordInitials(word);

                        // 2. 全小写
                        if (lowerWord !== word) {
                            entryLines.push(`${word}\t${lowerWord}\t${Math.max(1, Math.round(baseWeight * 0.8))}`);
                        }
                        // 3. 全大写
                        if (upperWord !== word) {
                            entryLines.push(`${word}\t${upperWord}\t${Math.max(1, Math.round(baseWeight * 0.6))}`);
                        }
                        // 4. 词首缩写
                        if (initials !== word && initials.length > 0) {
                            entryLines.push(`${word}\t${initials}\t${Math.max(1, Math.round(baseWeight * 0.4))}`);
                        }
                    }
                } else {
                    // 中文：全拼带声调(基础权重) -> 全拼不带声调(基础权重*0.8) -> 声母缩写(基础权重*0.6) -> 首字母缩写(基础权重*0.4)
                    // 1. 全拼（带声调）- 保留空格
                    const pinyinWithTone = entry.pinyin;
                    const pinyinWithToneLower = entry.pinyin.toLowerCase();
                    entryLines.push(`${word}\t${pinyinWithTone}\t${baseWeight}`);

                    // 2. 全拼（带声调，全小写）- 如果有大小写差异
                    if (pinyinWithTone !== pinyinWithToneLower) {
                        entryLines.push(
                            `${word}\t${pinyinWithToneLower}\t${Math.max(1, Math.round(baseWeight * 0.9))}`
                        );
                    }

                    if (multiMatch) {
                        // 3. 全拼（不带声调）- 保留空格
                        const pinyinNoTone = this.removeTone(entry.pinyin);
                        entryLines.push(`${word}\t${pinyinNoTone}\t${Math.max(1, Math.round(baseWeight * 0.8))}`);

                        // 4. 声母缩写 - 保留空格
                        const initialAbbr = this.getInitialAbbreviation(pinyinNoTone);
                        if (initialAbbr.length > 0) {
                            entryLines.push(`${word}\t${initialAbbr}\t${Math.max(1, Math.round(baseWeight * 0.6))}`);
                        }

                        // 5. 首字母缩写 - 保留空格
                        const initials = this.getInitials(pinyinNoTone);
                        if (initials.length > 0) {
                            entryLines.push(`${word}\t${initials}\t${Math.max(1, Math.round(baseWeight * 0.4))}`);
                        }
                    }
                }
            });
        });

        return header + entryLines.join('\n') + '\n';
    }

    /**
     * 生成元数据文件
     */
    private async generateMetadata(
        outputDir: string,
        dictionaryId: string,
        dictionaryName: string,
        entries: DictionaryEntry[],
        format: string,
        version: string
    ): Promise<void> {
        const metadata = {
            id: dictionaryId,
            name: dictionaryName,
            format,
            createdAt: new Date().toISOString(),
            version,
            entryCount: entries.length,
            totalWords: entries.reduce((sum, entry) => sum + entry.words.length, 0),
            uniqueWords: new Set(entries.flatMap(e => e.words)).size,
            pinyinCount: entries.length,
            statistics: this.calculateStatistics(entries),
        };

        const metadataPath = path.join(outputDir, 'metadata.json');
        await fs.writeFile(metadataPath, JSON.stringify(metadata, null, 2), 'utf-8');
    }

    /**
     * 生成配置文件
     * @param outputDir 输出目录
     * @param safeName 安全的文件名
     */
    private async generateConfigFile(outputDir: string, safeName: string): Promise<void> {
        const config = `patch:
  "translator/dictionary": ${safeName}
`;

        const configPath = path.join(outputDir, `${safeName}.custom.yaml`);
        await fs.writeFile(configPath, config, 'utf-8');
    }

    /**
     * 生成说明文件
     */
    private async generateReadme(outputDir: string, dictionaryName: string, version: string): Promise<void> {
        const readme = `# ${dictionaryName}

## 使用说明

### 方式一：使用 custom.yaml（推荐）

将以下文件复制到 Rime 用户目录：

- \*.dict.yaml - 词库文件（必须）
- \*.custom.yaml - 配置文件

Rime 用户目录位置：
- Windows: %APPDATA%\\Rime\\
- macOS: ~/Library/Rime/
- Linux: ~/.local/share/fcitx5/rime/ 或 ~/.config/ibus/rime/

**重要**：macOS 鼠须管需要在 default.yaml 中添加词库引用：

1. 打开 Rime 用户目录下的 default.yaml
2. 在 \`import_tables:\` 部分添加词库名称，例如：
   \`\`\`yaml
   import_tables:
     - ai_example  # 对应 AI_example.dict.yaml
   \`\`\`
3. 重新部署

或者直接修改方案文件（如 luna_pinyin.schema.yaml）的 \`dictionary:\` 字段：

\`\`\`yaml
dictionary: ai_example
\`\`\`

### 方式二：直接修改方案

如果你使用的输入法方案支持直接指定词库，可以：

1. 将 \*.dict.yaml 复制到 Rime 用户目录
2. 在方案文件（如 luna_pinyin.schema.yaml）中修改：
   \`\`\`yaml
   dictionary: ai_example
   \`\`\`
3. 重新部署

### 3. 部署词库

- Windows: 右键点击系统托盘的 Rime 图标，选择 "重新部署"
- macOS: 在菜单栏点击 Rime 图标，选择 "重新部署"
- Linux: 根据输入法框架重新部署

### 4. 使用词库

重新部署后，在输入法中输入相关拼音即可看到专业词汇。例如：
- 输入 "kafangfenbu" 应出现 "卡方分布"

## 词库信息

- 词库名称: ${dictionaryName}
- 版本号: ${version}
- 生成时间: ${new Date().toLocaleString('zh-CN')}

---

由 [Rime Pro Dict](https://github.com/nagisa-win/rime-pro-dict) 生成
`;

        const readmePath = path.join(outputDir, 'README.md');
        await fs.writeFile(readmePath, readme, 'utf-8');
    }

    /**
     * 计算统计信息
     * @param entries 词库条目
     */
    private calculateStatistics(entries: DictionaryEntry[]) {
        const totalEntries = entries.length;
        const totalWords = entries.reduce((sum, entry) => sum + entry.words.length, 0);
        const uniqueWords = new Set(entries.flatMap(e => e.words)).size;

        const weights = entries.map(e => e.weight || 0);
        const avgWeight = weights.length > 0 ? weights.reduce((sum, w) => sum + w, 0) / weights.length : 0;

        const pinyinCounts = new Map<string, number>();
        entries.forEach(entry => {
            pinyinCounts.set(entry.pinyin, (pinyinCounts.get(entry.pinyin) || 0) + 1);
        });

        const topPinyin = Array.from(pinyinCounts.entries())
            .sort((a, b) => b[1] - a[1])
            .slice(0, 10)
            .map(([pinyin, count]) => ({ pinyin, count }));

        return {
            totalEntries,
            totalWords,
            uniqueWords,
            avgWeight: Math.round(avgWeight),
            pinyinCount: pinyinCounts.size,
            topPinyin,
        };
    }

    /**
     * 删除词库文件
     * @param dictionaryId 词库 ID
     */
    async deleteDictionary(dictionaryId: string): Promise<boolean> {
        try {
            const dictionaryDir = path.join(this.distDir, dictionaryId);
            await fs.rm(dictionaryDir, { recursive: true, force: true });
            return true;
        } catch (error) {
            console.error('删除词库失败:', error);
            return false;
        }
    }

    /**
     * 获取词库列表
     */
    async listDictionaries(): Promise<any[]> {
        try {
            const dictionaries: any[] = [];

            const dirs = await fs.readdir(this.distDir, { withFileTypes: true });

            for (const dir of dirs) {
                if (dir.isDirectory()) {
                    const metadataPath = path.join(this.distDir, dir.name, 'metadata.json');

                    try {
                        const metadataContent = await fs.readFile(metadataPath, 'utf-8');
                        const metadata = JSON.parse(metadataContent);
                        dictionaries.push({
                            ...metadata,
                            fileUrl: `/dist/${dir.name}/${metadata.name.replace(/[^a-zA-Z0-9_-]/g, '_')}.dict.yaml`,
                        });
                    } catch {
                        // 忽略元数据读取失败的目录
                    }
                }
            }

            return dictionaries.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        } catch (error) {
            console.error('获取词库列表失败:', error);
            return [];
        }
    }
}

// 单例模式
export const rimeGenerator = new RimeGenerator();
