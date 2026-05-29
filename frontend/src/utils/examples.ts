// 示例词表元信息，供首页和生成页直接载入。
export interface ExampleSource {
    id: string;
    title: string;
    description: string;
    fileName: string;
    assetPath: string;
    suggestedDictionaryName: string;
}

export const EXAMPLE_SOURCES: ExampleSource[] = [
    {
        id: 'medical-general',
        title: '临床常用医学词表',
        description: '适合综合临床、病历书写、门诊住院常见诊断和检查用语。',
        fileName: 'med-example.txt',
        assetPath: 'docs/med-example.txt',
        suggestedDictionaryName: '临床常用词表',
    },
    {
        id: 'cardiology',
        title: '心内科高频词表',
        description: '覆盖冠心病、心衰、心律失常、介入治疗和常用检查指标。',
        fileName: 'cardiology-example.txt',
        assetPath: 'docs/cardiology-example.txt',
        suggestedDictionaryName: '心内科词表',
    },
    {
        id: 'imaging',
        title: '影像科报告词表',
        description: '适合 CT、MRI、超声、PET-CT 和报告描述常用术语。',
        fileName: 'imaging-example.txt',
        assetPath: 'docs/imaging-example.txt',
        suggestedDictionaryName: '影像科词表',
    },
    {
        id: 'pharmacy',
        title: '药学与处方词表',
        description: '覆盖通用药名、用法用量、抗感染、心血管和肿瘤常用药。',
        fileName: 'pharmacy-example.txt',
        assetPath: 'docs/pharmacy-example.txt',
        suggestedDictionaryName: '药学词表',
    },
    {
        id: 'ai',
        title: '人工智能专业词表',
        description: '适合科研写作、课程讲义和技术交流中的 AI 高频术语。',
        fileName: 'AI-example.txt',
        assetPath: 'docs/AI-example.txt',
        suggestedDictionaryName: '人工智能词表',
    },
    {
        id: 'law',
        title: '法律文书高频词表',
        description: '适合合同、诉讼、仲裁、公司法务和合规审查写作。',
        fileName: 'law-example.txt',
        assetPath: 'docs/law-example.txt',
        suggestedDictionaryName: '法律文书词表',
    },
];
