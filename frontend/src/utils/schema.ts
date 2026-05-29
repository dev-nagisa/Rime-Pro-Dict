import type { SchemaPatchOption, SchemaPreset } from '@/types';

// 常见 Rime 方案预设。
export const SCHEMA_PRESETS: SchemaPatchOption[] = [
    {
        label: '朙月拼音',
        preset: 'luna_pinyin',
        schemaId: 'luna_pinyin',
        description: '标准全拼方案。开启多重匹配后，会额外写入简拼补丁规则。',
    },
    {
        label: '小鹤双拼',
        preset: 'double_pinyin_flypy',
        schemaId: 'double_pinyin_flypy',
        description: '适合已经在用小鹤双拼的人，直接把词典挂到现有双拼方案上。',
    },
    {
        label: '微软双拼',
        preset: 'double_pinyin_mspy',
        schemaId: 'double_pinyin_mspy',
        description: '适合已经在用微软双拼的人，直接把词典挂到现有双拼方案上。',
    },
    {
        label: '自定义方案',
        preset: 'custom',
        schemaId: '',
        description: '手动填写真实 schema id，适配你已经在用的 Rime 方案。',
    },
];

// 根据预设拿到默认 schema id。
export const getSchemaIdByPreset = (preset: SchemaPreset): string => {
    return SCHEMA_PRESETS.find(item => item.preset === preset)?.schemaId ?? '';
};
