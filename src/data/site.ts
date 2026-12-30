export interface ExperienceItem {
  org: string;
  orgEn: string;
  time: string;
  timeEn: string;
  desc: string;
  descEn: string;
  current?: boolean;
}

export interface ProjectItem {
  name: string;
  nameEn?: string;
  url: string;
  desc: string;
  descEn: string;
}

export const SITE = {
  title: 'Hubert · 何文康',
  description:
    '何文康（Hubert）的个人主页与数字空间，记录 AI Agent、多模态大模型工程实践、城市足迹、书架与日常思考。',
  url: 'https://hwklab.com/',
  siteName: 'HWK Lab',
  email: 'hewenkang@mail.ustc.edu.cn',
  github: 'https://github.com/Hubert-hwk',
  wechatQr: '/images/wechat-qr.jpg',
  wechatName: '手心火.',
  xiaohongshuQr: '/images/xiaohongshu-qr.jpg',
  xiaohongshuId: '9590097784',
  foodMap: 'https://food.hwklab.com',
  gallery: 'https://gallery.hwklab.com',
  avatar: '/images/avatar.jpg',
  ogImage: 'https://hwklab.com/images/cover1.jpg',
  motto: '把复杂问题拆成可运行的系统。',
  mottoEn: 'Turn complex problems into working systems.',
  heroCounts: '10 篇文稿 · 2024–2026 · 合肥 / 北京',
  heroCountsEn: '10 essays · 2024–2026 · Hefei / Beijing',
  heroTagline:
    '何文康 · 中科大控制科学与工程硕士，平时折腾大模型工程、个人记忆系统与生活记录。',
  heroTaglineEn:
    'Wenkang He (Hubert) · M.Eng. student in Control Science & Engineering at USTC, building LLM agents, personal memory systems, and quiet digital tools.',
  heroWords: ['AI Agents', '多模态系统', '个人记忆库', '开源工具'],
  heroWordsEn: ['AI Agents', 'Multimodal Systems', 'Personal Memory', 'Open Tools'],
} as const;

export const EXPERIENCES: ExperienceItem[] = [
  {
    org: '腾讯 CDG 基础研究中心',
    orgEn: 'Tencent CDG Foundation Research',
    time: '2026.06 - 至今',
    timeEn: 'Jun 2026 – Present',
    desc: '北京 · Nova Agent 自进化系统，做轨迹步级归因、Harness 调优与双层门禁。',
    descEn: 'Beijing · Self-evolving Nova Agent systems: step-level trajectory attribution, harness tuning, and dual-layer gating.',
    current: true,
  },
  {
    org: '科大讯飞 AI 研究院',
    orgEn: 'iFLYTEK AI Research',
    time: '2026.02 - 2026.05',
    timeEn: 'Feb – May 2026',
    desc: '合肥 · 多模态大模型拍照作业批改、动态路由与 Qwen3-VL 后训练优化。',
    descEn: 'Hefei · Multimodal grading with dynamic routing and Qwen3-VL post-training optimization.',
  },
  {
    org: '华为终端 BG 旗舰手机软件部',
    orgEn: 'Huawei Consumer BG · Flagship OS',
    time: '2025.06 - 2025.08',
    timeEn: 'Jun – Aug 2025',
    desc: '上海 · 鸿蒙日志混合检索 RAG 与 Multi-Agent 智能诊断流程。',
    descEn: 'Shanghai · Hybrid-retrieval RAG for HarmonyOS logs and Multi-Agent diagnostics.',
  },
  {
    org: '中国科学技术大学 · 硕士',
    orgEn: 'USTC · M.Eng.',
    time: '2024.09 - 至今',
    timeEn: 'Sep 2024 – Present',
    desc: '控制科学与工程 · IJCNN 2026 论文录用（本科毕业于上海大学）。',
    descEn: 'Control Science & Engineering · IJCNN 2026 accepted (B.Eng., Shanghai University).',
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    name: 'Home Audio Brain',
    url: 'https://github.com/Hubert-hwk/home-audio-brain',
    desc: '本地语音记忆中枢，把日常对话与口述灵感沉淀为可检索的个人记忆库。',
    descEn: 'Local voice-first memory hub turning daily conversations and spoken ideas into searchable personal context.',
  },
  {
    name: '美食点亮地图 · food.hwklab.com',
    nameEn: 'Food Check-in Map · food.hwklab.com',
    url: 'https://food.hwklab.com',
    desc: '基于 Cloudflare Workers + D1 + R2 的个人探店打卡地图与消费记录。',
    descEn: 'Personal dining map and expense log powered by Cloudflare Workers, D1, and R2.',
  },
  {
    name: 'dsh-loop-doctor',
    url: 'https://github.com/Hubert-hwk/dsh-loop-doctor',
    desc: 'DeepSeek Harness 日志自诊断插件，发现弯路与死循环并可回放验证。',
    descEn: 'Self-diagnostic plugin for DeepSeek Harness logs to detect loops, detours, and verify replays.',
  },
  {
    name: 'HealthFlow',
    url: 'https://github.com/Hubert-hwk/Health-Flow',
    desc: '多模态体检报告坐标对齐、DPO 安全对齐与 GraphRAG 辅助原型。',
    descEn: 'Multimodal medical report grounding, DPO safety alignment, and GraphRAG assistant prototype.',
  },
];
