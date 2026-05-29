import type { BuildDictionaryResult, DictionaryHistoryRecord, WorkerBuildPayload, WorkerResponse } from '@/types';
import { downloadBundle, downloadYaml } from './exporter';
import { getHistoryRecord, listHistory, removeHistory, saveHistory } from './history';

// 懒加载 worker，避免首屏额外开销。
let workerInstance: Worker | null = null;

const getWorker = (): Worker => {
    if (!workerInstance) {
        workerInstance = new Worker(new URL('./worker/dictionary.worker.ts', import.meta.url), { type: 'module' });
    }
    return workerInstance;
};

// 调用 worker 构建词典。
export const buildDictionary = async (payload: WorkerBuildPayload): Promise<BuildDictionaryResult> => {
    const worker = getWorker();

    return new Promise((resolve, reject) => {
        const handleMessage = (event: MessageEvent<WorkerResponse<BuildDictionaryResult>>) => {
            worker.removeEventListener('message', handleMessage);
            worker.removeEventListener('error', handleError);

            if (event.data.ok && event.data.data) {
                resolve(event.data.data);
                return;
            }

            reject(new Error(event.data.error || '浏览器端词典生成失败'));
        };

        const handleError = (error: ErrorEvent) => {
            worker.removeEventListener('message', handleMessage);
            worker.removeEventListener('error', handleError);
            reject(error.error ?? new Error(error.message));
        };

        worker.addEventListener('message', handleMessage);
        worker.addEventListener('error', handleError);
        worker.postMessage(payload, [payload.buffer]);
    });
};

// 保存生成历史。
export const saveDictionaryHistory = async (record: DictionaryHistoryRecord): Promise<void> => {
    await saveHistory(record);
};

// 读取历史记录。
export const listDictionaryHistory = async (): Promise<DictionaryHistoryRecord[]> => {
    return listHistory();
};

// 删除历史记录。
export const removeDictionaryHistory = async (id: string): Promise<void> => {
    await removeHistory(id);
};

// 下载主词典文件。
export const downloadDictionaryYaml = async (id: string): Promise<void> => {
    const record = await getHistoryRecord(id);
    if (!record) {
        throw new Error('本地历史中不存在该词典');
    }

    downloadYaml(record);
};

// 下载完整 ZIP 套件。
export const downloadDictionaryBundle = async (id: string): Promise<void> => {
    const record = await getHistoryRecord(id);
    if (!record) {
        throw new Error('本地历史中不存在该词典');
    }

    await downloadBundle(record);
};
