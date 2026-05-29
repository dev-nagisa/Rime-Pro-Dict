import type { DictionaryHistoryRecord } from '@/types';

const DB_NAME = 'rime-pro-dict';
const STORE_NAME = 'dictionary-history';
const DB_VERSION = 1;

// 打开 IndexedDB。
const openDatabase = (): Promise<IDBDatabase> =>
    new Promise((resolve, reject) => {
        const request = window.indexedDB.open(DB_NAME, DB_VERSION);

        request.onerror = () => reject(new Error('无法打开本地词典历史数据库'));
        request.onsuccess = () => resolve(request.result);
        request.onupgradeneeded = () => {
            const database = request.result;
            if (!database.objectStoreNames.contains(STORE_NAME)) {
                const store = database.createObjectStore(STORE_NAME, { keyPath: 'id' });
                store.createIndex('createdAt', 'createdAt');
                store.createIndex('dictionaryName', 'dictionaryName');
            }
        };
    });

// 读写事务包装。
const withStore = async <T>(
    mode: IDBTransactionMode,
    handler: (store: IDBObjectStore, resolve: (value: T) => void, reject: (reason?: unknown) => void) => void
): Promise<T> => {
    const database = await openDatabase();

    return new Promise((resolve, reject) => {
        const transaction = database.transaction(STORE_NAME, mode);
        const store = transaction.objectStore(STORE_NAME);

        transaction.onerror = () => reject(transaction.error ?? new Error('本地词典历史操作失败'));
        transaction.oncomplete = () => database.close();

        handler(store, resolve, reject);
    });
};

// 保存历史记录。
export const saveHistory = async (record: DictionaryHistoryRecord): Promise<void> => {
    await withStore<void>('readwrite', (store, resolve, reject) => {
        const request = store.put(record);
        request.onsuccess = () => resolve();
        request.onerror = () => reject(request.error);
    });
};

// 获取全部历史记录。
export const listHistory = async (): Promise<DictionaryHistoryRecord[]> => {
    return withStore<DictionaryHistoryRecord[]>('readonly', (store, resolve, reject) => {
        const request = store.getAll();
        request.onsuccess = () => {
            const records = (request.result as DictionaryHistoryRecord[]).sort((left, right) =>
                right.createdAt.localeCompare(left.createdAt)
            );
            resolve(records);
        };
        request.onerror = () => reject(request.error);
    });
};

// 获取单条历史记录。
export const getHistoryRecord = async (id: string): Promise<DictionaryHistoryRecord | undefined> => {
    return withStore<DictionaryHistoryRecord | undefined>('readonly', (store, resolve, reject) => {
        const request = store.get(id);
        request.onsuccess = () => resolve(request.result as DictionaryHistoryRecord | undefined);
        request.onerror = () => reject(request.error);
    });
};

// 删除历史记录。
export const removeHistory = async (id: string): Promise<void> => {
    await withStore<void>('readwrite', (store, resolve, reject) => {
        const request = store.delete(id);
        request.onsuccess = () => resolve();
        request.onerror = () => reject(request.error);
    });
};
