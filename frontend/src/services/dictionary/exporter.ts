import JSZip from 'jszip';
import type { DictionaryHistoryRecord } from '@/types';
import { downloadBlob } from '@/utils/file';

// 下载词典主文件。
export const downloadYaml = (record: DictionaryHistoryRecord): void => {
    const blob = new Blob([record.files.yamlContent], { type: 'text/yaml;charset=utf-8' });
    downloadBlob(blob, record.files.yamlFileName);
};

// 下载完整 ZIP 套件。
export const downloadBundle = async (record: DictionaryHistoryRecord): Promise<void> => {
    const zip = new JSZip();

    zip.file(record.files.yamlFileName, record.files.yamlContent);
    zip.file(record.files.patchFileName, record.files.patchContent);
    zip.file(record.files.metadataFileName, record.files.metadataContent);
    zip.file(record.files.readmeFileName, record.files.readmeContent);
    zip.file(
        'input-options.json',
        JSON.stringify(
            {
                parseOptions: record.parseOptions,
                generateOptions: record.generateOptions,
                sourceFileName: record.sourceFileName,
            },
            null,
            2
        )
    );

    const blob = await zip.generateAsync({ type: 'blob' });
    downloadBlob(blob, `${record.tableName}-bundle.zip`);
};
