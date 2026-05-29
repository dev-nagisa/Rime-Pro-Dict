import * as XLSX from 'xlsx';
import { pinyin } from 'pinyin-pro';
import type {
    BuildDictionaryResult,
    DictionaryLine,
    DictionaryStatistics,
    GenerateOptions,
    ParseOptions,
    WorkerBuildPayload,
    WorkerResponse,
} from '@/types';
import { getSchemaIdByPreset } from '@/utils/schema';
import { toSafeTableName } from '@/utils/file';

// 统计元信息，避免重复计算。
interface NormalizedWordsResult {
    words: string[];
    counts: Map<string, number>;
    originalWordCount: number;
}

// 识别中文字符。
const hasChinese = (value: string): boolean => /[\u4e00-\u9fa5]/.test(value);

// 去掉声调，生成 Rime 更稳妥的主编码。
const stripTone = (value: string): string =>
    pinyin(value, {
        toneType: 'none',
        type: 'array',
        v: true,
        nonZh: 'consecutive',
    })
        .map(part => part.trim().toLowerCase())
        .filter(Boolean)
        .join(' ');

// 带调拼音只用于展示或说明，不作为主码。
const toTonePinyin = (value: string): string =>
    pinyin(value, {
        toneType: 'symbol',
        type: 'array',
        v: true,
        nonZh: 'consecutive',
    })
        .map(part => part.trim().toLowerCase())
        .filter(Boolean)
        .join(' ');

// 读取源文件里的原始词列表。
const parseSourceWords = (buffer: ArrayBuffer, fileName: string, parseOptions: ParseOptions): string[] => {
    const lowerName = fileName.toLowerCase();

    if (lowerName.endsWith('.txt')) {
        return new TextDecoder('utf-8').decode(buffer).split(/\r?\n/);
    }

    const workbook = XLSX.read(buffer, { type: 'array' });
    const sheetIndex = Math.max(0, parseOptions.sheetIndex);
    const sheetName = workbook.SheetNames[sheetIndex] ?? workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];

    if (!worksheet) {
        return [];
    }

    const rows = XLSX.utils.sheet_to_json<Array<string | number | boolean | null>>(worksheet, { header: 1 });
    const columnIndex = Math.max(0, parseOptions.column);
    return rows.map(row => String(row?.[columnIndex] ?? ''));
};

// 规范化词条内容。
const normalizeWords = (input: string[], parseOptions: ParseOptions): NormalizedWordsResult => {
    const normalized = parseOptions.trimWhitespace ? input.map(item => item.trim()) : [...input];
    const withoutEmpty = parseOptions.skipEmpty ? normalized.filter(Boolean) : normalized;
    const counts = new Map<string, number>();

    withoutEmpty.forEach(word => {
        counts.set(word, (counts.get(word) ?? 0) + 1);
    });

    const words = parseOptions.deduplicate ? Array.from(new Set(withoutEmpty)) : withoutEmpty;
    return {
        words,
        counts,
        originalWordCount: withoutEmpty.length,
    };
};

// 生成单个词的多重编码。
const buildCodes = (word: string, generateOptions: GenerateOptions): string[] => {
    if (hasChinese(word)) {
        const mainCode = stripTone(word);
        return mainCode ? [mainCode] : [];
    }

    const normalizedWord = word.trim();
    const lowerWord = normalizedWord.toLowerCase();
    const variants = [lowerWord];

    if (generateOptions.multiMatch) {
        variants.push(normalizedWord.toUpperCase());
        variants.push(
            normalizedWord
                .split(/\s+/)
                .map(item => item.charAt(0).toLowerCase())
                .join('')
        );
    }

    return Array.from(new Set(variants.filter(Boolean)));
};

// 生成权重。
const getWeight = (word: string, counts: Map<string, number>, addWeight: boolean): number => {
    if (!addWeight) {
        return 1;
    }

    const count = counts.get(word) ?? 1;
    return Math.max(1, Math.min(9999, 1000 + count * 120));
};

// 生成词条行。
const buildLines = (words: string[], counts: Map<string, number>, generateOptions: GenerateOptions): DictionaryLine[] => {
    const lines = words.flatMap(word => {
        const baseWeight = getWeight(word, counts, generateOptions.addWeight);
        const codes = buildCodes(word, generateOptions);

        return codes.map((code, index) => ({
            text: word,
            code,
            weight: Math.max(1, Math.min(9999, Math.round(baseWeight * (index === 0 ? 1 : index === 1 ? 0.8 : 0.6)))),
        }));
    });

    switch (generateOptions.sortStrategy) {
        case 'pinyin':
            return [...lines].sort((left, right) => left.code.localeCompare(right.code) || left.text.localeCompare(right.text));
        case 'weight':
            return [...lines].sort((left, right) => right.weight - left.weight || left.code.localeCompare(right.code));
        default:
            return lines;
    }
};

// 计算统计信息。
const getStatistics = (lines: DictionaryLine[]): DictionaryStatistics => {
    const codeMap = new Map<string, number>();
    const weightTotal = lines.reduce((sum, line) => {
        codeMap.set(line.code, (codeMap.get(line.code) ?? 0) + 1);
        return sum + line.weight;
    }, 0);

    return {
        totalEntries: lines.length,
        uniqueWords: new Set(lines.map(line => line.text)).size,
        avgWeight: lines.length > 0 ? Math.round(weightTotal / lines.length) : 0,
        codeCount: codeMap.size,
        topCodes: Array.from(codeMap.entries())
            .sort((left, right) => right[1] - left[1])
            .slice(0, 8)
            .map(([code, count]) => ({ code, count })),
    };
};

// 生成合法词典头。
const buildYamlHeader = (tableName: string, sortStrategy: GenerateOptions['sortStrategy']): string => {
    const sortValue = sortStrategy === 'weight' ? 'by_weight' : 'original';
    return [
        '---',
        `name: ${tableName}`,
        'version: "1.0"',
        `sort: ${sortValue}`,
        'use_preset_vocabulary: false',
        'columns:',
        '  - text',
        '  - code',
        '  - weight',
        '...',
        '',
    ].join('\n');
};

// 生成词典主体。
const buildYamlContent = (tableName: string, lines: DictionaryLine[], sortStrategy: GenerateOptions['sortStrategy']): string => {
    const header = buildYamlHeader(tableName, sortStrategy);
    const body = lines.map(line => `${line.text}\t${line.code}\t${line.weight}`).join('\n');
    return `${header}${body}\n`;
};

// 生成简拼补丁规则，让全拼方案在不改词典编码的情况下支持首字母和声母简拼。
const buildAbbreviationRules = (): string[] => {
    return [
        '    - abbrev/^([a-z]).+$/$1/',
        '    - abbrev/^([zcs]h).+$/$1/',
        '    - abbrev/^([a-z]).* ([a-z]).+$/$1$2/',
        '    - abbrev/^([zcs]h).* ([a-z]).+$/$1$2/',
        '    - abbrev/^([a-z]).* ([zcs]h).+$/$1$2/',
        '    - abbrev/^([zcs]h).* ([zcs]h).+$/$1$2/',
        '    - abbrev/^([a-z]).* ([a-z]).* ([a-z]).+$/$1$2$3/',
        '    - abbrev/^([zcs]h).* ([a-z]).* ([a-z]).+$/$1$2$3/',
        '    - abbrev/^([a-z]).* ([zcs]h).* ([a-z]).+$/$1$2$3/',
        '    - abbrev/^([a-z]).* ([a-z]).* ([zcs]h).+$/$1$2$3/',
        '    - abbrev/^([zcs]h).* ([zcs]h).* ([a-z]).+$/$1$2$3/',
        '    - abbrev/^([zcs]h).* ([a-z]).* ([zcs]h).+$/$1$2$3/',
        '    - abbrev/^([a-z]).* ([zcs]h).* ([zcs]h).+$/$1$2$3/',
        '    - abbrev/^([zcs]h).* ([zcs]h).* ([zcs]h).+$/$1$2$3/',
        '    - abbrev/^([a-z]).* ([a-z]).* ([a-z]).* ([a-z]).+$/$1$2$3$4/',
        '    - abbrev/^([zcs]h).* ([a-z]).* ([a-z]).* ([a-z]).+$/$1$2$3$4/',
        '    - abbrev/^([a-z]).* ([zcs]h).* ([a-z]).* ([a-z]).+$/$1$2$3$4/',
        '    - abbrev/^([a-z]).* ([a-z]).* ([zcs]h).* ([a-z]).+$/$1$2$3$4/',
        '    - abbrev/^([a-z]).* ([a-z]).* ([a-z]).* ([zcs]h).+$/$1$2$3$4/',
    ];
};

// 生成 schema 补丁文件。
const buildPatchContent = (schemaId: string, tableName: string, multiMatch: boolean): string => {
    const lines = [
        `# ${schemaId}.custom.yaml`,
        'patch:',
        `  "translator/dictionary": ${tableName}`,
        '  "translator/enable_user_dict": true',
    ];

    if (multiMatch) {
        lines.push('  "speller/algebra/+":');
        lines.push(...buildAbbreviationRules());
    }

    lines.push('');
    return lines.join('\n');
};

// 生成安装说明。
const buildReadmeContent = (
    dictionaryName: string,
    tableName: string,
    schemaId: string,
    lines: DictionaryLine[],
    sourceFileName: string
): string => {
    const preview = lines
        .slice(0, 5)
        .map(line => `- ${line.text} -> ${line.code}`)
        .join('\n');

    return `# ${dictionaryName}

这是由浏览器本地生成的 Rime 词典套件。

## 文件说明

- \`${tableName}.dict.yaml\`：主词典文件
- \`${schemaId}.custom.yaml\`：目标方案补丁文件
- \`metadata.json\`：生成元数据

## 安装步骤

1. 将 \`${tableName}.dict.yaml\` 和 \`${schemaId}.custom.yaml\` 复制到 Rime 用户目录。
2. 保持你的主方案文件 id 为 \`${schemaId}\`，然后重新部署。
3. 如果你已经有自己的 \`${schemaId}.custom.yaml\`，请先合并补丁内容再部署。

## 生成信息

- 展示名称：${dictionaryName}
- 词典内部名：${tableName}
- 目标方案：${schemaId}
- 原始文件：${sourceFileName}
- 词条数量：${lines.length}

## 词条预览

${preview}

## 说明

- 主编码默认使用无调全拼，更符合常见 Rime 拼音方案。
- 如果你打开了多重匹配，工具会在 \`${schemaId}.custom.yaml\` 里追加简拼规则，而不是把简拼直接写进词典编码。
- 所有处理都在浏览器内完成，没有上传到服务器。
`;
};

// 生成 metadata。
const buildMetadataContent = (result: BuildDictionaryResult): string =>
    JSON.stringify(
        {
            id: result.id,
            dictionaryName: result.dictionaryName,
            tableName: result.tableName,
            schemaId: result.schemaId,
            createdAt: result.createdAt,
            sourceFileName: result.sourceFileName,
            entryCount: result.entryCount,
            statistics: result.statistics,
            parseOptions: result.parseOptions,
            generateOptions: result.generateOptions,
            sampleLines: result.sampleLines,
            previewTonePinyin: result.sampleLines.map(line => ({
                text: line.text,
                tone: hasChinese(line.text) ? toTonePinyin(line.text) : line.code,
            })),
        },
        null,
        2
    );

// 构造完整结果。
const buildDictionaryResult = (payload: WorkerBuildPayload): BuildDictionaryResult => {
    const schemaId = (payload.generateOptions.schemaPreset === 'custom'
        ? payload.generateOptions.schemaId
        : getSchemaIdByPreset(payload.generateOptions.schemaPreset) || payload.generateOptions.schemaId
    ).trim();

    if (!schemaId) {
        throw new Error('请选择或填写目标 Rime 方案 ID');
    }

    const words = parseSourceWords(payload.buffer, payload.fileName, payload.parseOptions);
    const normalized = normalizeWords(words, payload.parseOptions);

    if (normalized.words.length === 0) {
        throw new Error('没有可用于生成词典的有效词条');
    }

    const tableName = toSafeTableName(payload.generateOptions.dictionaryName);
    if (!tableName) {
        throw new Error('词典名称无法转换为有效文件名');
    }

    const lines = buildLines(normalized.words, normalized.counts, payload.generateOptions);
    const statistics = getStatistics(lines);
    const createdAt = new Date().toISOString();
    const id = typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `${Date.now()}`;

    const yamlFileName = `${tableName}${payload.generateOptions.format === 'user.dict.yaml' ? '.user' : ''}.dict.yaml`;
    const patchFileName = `${schemaId}.custom.yaml`;
    const metadataFileName = 'metadata.json';
    const readmeFileName = 'README.md';
    const sampleLines = lines.slice(0, 12);

    const baseResult: BuildDictionaryResult = {
        id,
        dictionaryName: payload.generateOptions.dictionaryName,
        tableName,
        schemaId,
        createdAt,
        sourceFileName: payload.fileName,
        entryCount: lines.length,
        originalWordCount: normalized.originalWordCount,
        uniqueWordCount: new Set(normalized.words).size,
        sampleLines,
        parseOptions: payload.parseOptions,
        generateOptions: {
            ...payload.generateOptions,
            schemaId,
        },
        statistics,
        files: {
            yamlFileName,
            patchFileName,
            metadataFileName,
            readmeFileName,
            yamlContent: '',
            patchContent: '',
            metadataContent: '',
            readmeContent: '',
        },
    };

    const yamlContent = buildYamlContent(tableName, lines, payload.generateOptions.sortStrategy);
    const patchContent = buildPatchContent(schemaId, tableName, payload.generateOptions.multiMatch);
    const readmeContent = buildReadmeContent(
        payload.generateOptions.dictionaryName,
        tableName,
        schemaId,
        lines,
        payload.fileName
    );

    const result: BuildDictionaryResult = {
        ...baseResult,
        files: {
            ...baseResult.files,
            yamlContent,
            patchContent,
            readmeContent,
            metadataContent: '',
        },
    };

    result.files.metadataContent = buildMetadataContent(result);
    return result;
};

// worker 消息处理。
self.onmessage = (event: MessageEvent<WorkerBuildPayload>) => {
    try {
        const result = buildDictionaryResult(event.data);
        const response: WorkerResponse<BuildDictionaryResult> = {
            ok: true,
            data: result,
        };
        self.postMessage(response);
    } catch (error) {
        const response: WorkerResponse<BuildDictionaryResult> = {
            ok: false,
            error: error instanceof Error ? error.message : '浏览器端词典生成失败',
        };
        self.postMessage(response);
    }
};
