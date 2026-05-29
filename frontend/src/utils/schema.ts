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
        label: '朙月拼音（简化字）',
        preset: 'luna_pinyin_simp',
        schemaId: 'luna_pinyin_simp',
        description: '官方常见简化字拼音方案，适合大多数简体中文用户。',
    },
    {
        label: '语句流输入',
        preset: 'luna_pinyin_fluency',
        schemaId: 'luna_pinyin_fluency',
        description: '官方语句流方案，适合连续输入整句的人。',
    },
    {
        label: '朙月拼音（繁体）',
        preset: 'luna_pinyin_tw',
        schemaId: 'luna_pinyin_tw',
        description: '官方繁体拼音方案，适合繁体中文输入场景。',
    },
    {
        label: '自然码双拼',
        preset: 'double_pinyin',
        schemaId: 'double_pinyin',
        description: '官方自然码双拼方案。',
    },
    {
        label: '智能 ABC 双拼',
        preset: 'double_pinyin_abc',
        schemaId: 'double_pinyin_abc',
        description: '官方智能 ABC 双拼方案。',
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
        label: '拼音加加双拼',
        preset: 'double_pinyin_pyjj',
        schemaId: 'double_pinyin_pyjj',
        description: '官方拼音加加双拼方案。',
    },
    {
        label: '四通双拼',
        preset: 'double_pinyin_st',
        schemaId: 'double_pinyin_st',
        description: '官方四通双拼方案。',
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
