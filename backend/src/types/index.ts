// 请求类型
export interface UploadRequest {
    file: Express.Multer.File;
    dictionaryName?: string;
}

export interface GenerateDictionaryRequest {
    fileId: string;
    dictionaryName?: string;
    format?: 'dict.yaml' | 'user.dict.yaml';
}

export interface GenerateDictionaryResponse {
    success: boolean;
    dictionaryId: string;
    fileName: string;
    entryCount: number;
    downloadUrl: string;
}

// 响应类型
export interface ApiResponse<T> {
    success: boolean;
    data?: T;
    error?: string;
    message?: string;
}

// 词库类型
export interface Dictionary {
    id: string;
    name: string;
    description?: string;
    version: string;
    entryCount: number;
    createdAt: string;
    updatedAt: string;
    fileName: string;
    filePath: string;
    fileSize: number;
}

export interface DictionaryEntry {
    pinyin: string;
    words: string[];
    weight?: number;
}

// 文件类型
export interface UploadedFile {
    id: string;
    originalName: string;
    fileName: string;
    filePath: string;
    fileSize: number;
    mimeType: string;
    uploadedAt: string;
}

// Rime 配置类型
export interface RimeConfig {
    name: string;
    version: string;
    sort: 'by_weight' | 'by_pinyin' | 'by_pinyin_then_weight';
    use_preset_vocabulary: boolean;
    import_tables: string[];
    columns: number;
    comment_format: string;
}

// 词库统计类型
export interface DictionaryStats {
    totalEntries: number;
    uniqueWords: number;
    avgWeight: number;
    pinyinCount: number;
    topPinyin: Array<{ pinyin: string; count: number }>;
}

// 任务状态类型
export interface TaskStatus {
    id: string;
    type: 'upload' | 'generate' | 'export';
    status: 'pending' | 'processing' | 'completed' | 'failed';
    progress: number;
    message: string;
    result?: any;
    error?: string;
    createdAt: string;
    updatedAt: string;
}
