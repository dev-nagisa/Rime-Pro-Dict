import type { SchemaPatchOption, SchemaPreset } from '@/types';

// 常见 Rime 方案预设。
export const SCHEMA_PRESETS: SchemaPatchOption[] = [
    {
        label: '朙月拼音',
        preset: 'luna_pinyin',
        schemaId: 'luna_pinyin',
        description: '适用于常见的拼音输入方案，默认推荐。',
    },
    {
        label: '鼠须管方案',
        preset: 'squirrel',
        schemaId: 'squirrel',
        description: '用于 macOS 鼠须管自定义方案场景。',
    },
    {
        label: '小狼毫方案',
        preset: 'weasel',
        schemaId: 'weasel',
        description: '用于 Windows 小狼毫自定义方案场景。',
    },
    {
        label: '自定义方案',
        preset: 'custom',
        schemaId: '',
        description: '手动填写 schema id，适配已有自定义方案。',
    },
];

// 根据预设拿到默认 schema id。
export const getSchemaIdByPreset = (preset: SchemaPreset): string => {
    return SCHEMA_PRESETS.find(item => item.preset === preset)?.schemaId ?? '';
};
