export interface ExperienceItem {
  org: string;
  time: string;
  desc: string;
  current?: boolean;
}

export interface ProjectItem {
  name: string;
  url: string;
  desc: string;
}

export const SITE = {
  title: 'Hubert · 何文康',
  description:
    '何文康（Hubert）的个人主页与数字空间，记录 AI Agent、多模态大模型工程实践、城市足迹、书架与日常思考。',
  url: 'https://hwklab.com/',
  siteName: 'HWK Lab',
  email: 'hewenkang@mail.ustc.edu.cn',
  github: 'https://github.com/Hubert-hwk',
  foodMap: 'https://food.hwklab.com',
  gallery: 'https://gallery.hwklab.com',
  avatar: '/images/avatar.jpg',
  ogImage: 'https://hwklab.com/images/cover1.jpg',
  motto: '把复杂问题拆成可运行的系统。',
  heroCounts: '10 篇文稿 · 2024–2026 · 合肥 / 北京',
  heroTagline:
    '何文康 · 中科大控制科学与工程硕士，平时折腾大模型工程、个人记忆系统与生活记录。',
  heroWords: ['AI Agents', '多模态系统', '个人记忆库', '开源工具'],
} as const;

export const EXPERIENCES: ExperienceItem[] = [
  {
    org: '腾讯 CDG 基础研究中心',
    time: '2026.06 - 至今',
    desc: '北京 · Nova Agent 自进化系统，做轨迹步级归因、Harness 调优与双层门禁。',
    current: true,
  },
  {
    org: '科大讯飞 AI 研究院',
    time: '2026.02 - 2026.05',
    desc: '合肥 · 多模态大模型拍照作业批改、动态路由与 Qwen3-VL 后训练优化。',
  },
  {
    org: '华为终端 BG 旗舰手机软件部',
    time: '2025.06 - 2025.08',
    desc: '上海 · 鸿蒙日志混合检索 RAG 与 Multi-Agent 智能诊断流程。',
  },
  {
    org: '中国科学技术大学 · 硕士',
    time: '2024.09 - 至今',
    desc: '控制科学与工程 · IJCNN 2026 论文录用（本科毕业于上海大学）。',
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    name: 'Home Audio Brain',
    url: 'https://github.com/Hubert-hwk/home-audio-brain',
    desc: '本地语音记忆中枢，把日常对话与口述灵感沉淀为可检索的个人记忆库。',
  },
  {
    name: '美食点亮地图 · food.hwklab.com',
    url: 'https://food.hwklab.com',
    desc: '基于 Cloudflare Workers + D1 + R2 的个人探店打卡地图与消费记录。',
  },
  {
    name: 'dsh-loop-doctor',
    url: 'https://github.com/Hubert-hwk/dsh-loop-doctor',
    desc: 'DeepSeek Harness 日志自诊断插件，发现弯路与死循环并可回放验证。',
  },
  {
    name: 'HealthFlow',
    url: 'https://github.com/Hubert-hwk/Health-Flow',
    desc: '多模态体检报告坐标对齐、DPO 安全对齐与 GraphRAG 辅助原型。',
  },
];
