// 解析选项，控制源文件清洗方式。
export interface ParseOptions {
    sheetIndex: number;
    column: number;
    skipEmpty: boolean;
    trimWhitespace: boolean;
    deduplicate: boolean;
}

// 生成排序策略，区分 Rime sort 和生成前预排序。
export type GenerateSortStrategy = 'weight' | 'original' | 'pinyin';

// 目标方案预设。
export type SchemaPreset =
    | 'luna_pinyin'
    | 'luna_pinyin_simp'
    | 'luna_pinyin_fluency'
    | 'luna_pinyin_tw'
    | 'double_pinyin'
    | 'double_pinyin_abc'
    | 'double_pinyin_flypy'
    | 'double_pinyin_mspy'
    | 'double_pinyin_pyjj'
    | 'double_pinyin_st'
    | 'custom';

// 词典生成选项。
export interface GenerateOptions {
    dictionaryName: string;
    format: 'dict.yaml' | 'user.dict.yaml';
    sortStrategy: GenerateSortStrategy;
    addWeight: boolean;
    multiMatch: boolean;
    schemaPreset: SchemaPreset;
    schemaId: string;
}

// 目标方案信息。
export interface SchemaPatchOption {
    label: string;
    preset: SchemaPreset;
    schemaId: string;
    description: string;
}

// 单条 Rime 词条。
export interface DictionaryLine {
    text: string;
    code: string;
    weight: number;
}

// 词典统计信息。
export interface DictionaryStatistics {
    totalEntries: number;
    uniqueWords: number;
    avgWeight: number;
    codeCount: number;
    topCodes: Array<{ code: string; count: number }>;
}

// 生成文件集合。
export interface GeneratedFiles {
    yamlFileName: string;
    patchFileName: string;
    metadataFileName: string;
    readmeFileName: string;
    yamlContent: string;
    patchContent: string;
    metadataContent: string;
    readmeContent: string;
}

// worker 返回的完整结果。
export interface BuildDictionaryResult {
    id: string;
    dictionaryName: string;
    tableName: string;
    schemaId: string;
    createdAt: string;
    sourceFileName: string;
    entryCount: number;
    originalWordCount: number;
    uniqueWordCount: number;
    sampleLines: DictionaryLine[];
    parseOptions: ParseOptions;
    generateOptions: GenerateOptions;
    statistics: DictionaryStatistics;
    files: GeneratedFiles;
}

// 历史记录实体。
export interface DictionaryHistoryRecord extends BuildDictionaryResult {}

// worker 请求载荷。
export interface WorkerBuildPayload {
    fileName: string;
    mimeType: string;
    buffer: ArrayBuffer;
    parseOptions: ParseOptions;
    generateOptions: GenerateOptions;
}

// worker 响应结构。
export interface WorkerResponse<T> {
    ok: boolean;
    data?: T;
    error?: string;
}
