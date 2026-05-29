import { pinyin } from 'pinyin-pro';

// 把中文名称转成无调拼音，作为 Rime 更稳妥的内部文件名。
const toPinyinSlug = (value: string): string => {
    return pinyin(value, {
        toneType: 'none',
        type: 'array',
        v: true,
        nonZh: 'consecutive',
    })
        .map(part => part.trim().toLowerCase())
        .filter(Boolean)
        .join('_');
};

// 转换为稳定的安全词典名。
export const toSafeTableName = (value: string): string => {
    const normalizedValue = value
        .normalize('NFKD')
        .replace(/[\u0300-\u036f]/g, '')
        .trim();

    const asciiSafeName = normalizedValue
        .replace(/[^a-zA-Z0-9_-]+/g, '_')
        .replace(/^_+|_+$/g, '')
        .toLowerCase();

    if (asciiSafeName) {
        return asciiSafeName;
    }

    return toPinyinSlug(normalizedValue)
        .replace(/[^a-z0-9_-]+/g, '_')
        .replace(/^_+|_+$/g, '');
};

// 格式化文件大小。
export const formatFileSize = (bytes: number): string => {
    if (bytes === 0) {
        return '0 B';
    }

    const units = ['B', 'KB', 'MB', 'GB'];
    const level = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
    const value = bytes / 1024 ** level;
    return `${value.toFixed(value >= 10 || level === 0 ? 0 : 1)} ${units[level]}`;
};

// 下载文本或二进制文件。
export const downloadBlob = (blob: Blob, fileName: string): void => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
};
