export interface PostMeta {
  id: string;
  date: string;
  url: string;
  title: string;
  tag: string;
  excerpt?: string;
  offsetPx?: number;
}

export const POSTS_2026: PostMeta[] = [
  {
    id: 'github-project-update',
    date: '2026-08-02',
    url: '/2026/08/02/github-project-update/',
    title: '从兴趣代码到 AI 工程：我的 GitHub 近况',
    tag: '项目近况',
  },
  {
    id: 'agent-self-evolution-flywheel',
    date: '2026-08-14',
    url: '/2026/08/14/agent-self-evolution-flywheel/',
    title: '我把 Agent 自进化飞轮拆成了四件事：评测、记忆、落地、控制',
    tag: '自进化',
  },
  {
    id: 'dsh-loop-doctor',
    date: '2026-08-20',
    url: '/2026/08/20/dsh-loop-doctor/',
    title: '我把 DeepSeek Harness 的日志变成了 Agent 的自诊断医生：loop-doctor 插件家族开源',
    tag: '开源工具',
    offsetPx: -6,
  },
  {
    id: 'post-training-capability-integration',
    date: '2026-08-22',
    url: '/2026/08/22/post-training-capability-integration/',
    title: '把数学、代码、对话和工具装进一个基模：后训练能力整合的四条路线',
    tag: '后训练',
    offsetPx: 6,
  },
  {
    id: 'llm-as-a-verifier',
    date: '2026-08-27',
    url: '/2026/08/27/llm-as-a-verifier/',
    title: 'Agent 不是缺更多候选，而是缺一个会看过程的裁判：LLM-as-a-Verifier',
    tag: '评测裁判',
  },
  {
    id: 'evolving-agents-in-the-dark',
    date: '2026-09-08',
    url: '/2026/09/08/evolving-agents-in-the-dark/',
    title: 'Agent 不看答案，也能学会把自己改得更好？我拆解了微软 RHO 的「黑暗进化」',
    tag: '无监督进化',
    offsetPx: -9,
  },
  {
    id: 'llm-agent-harness-runtime',
    date: '2026-09-08',
    url: '/2026/09/08/llm-agent-harness-runtime/',
    title: '为什么同一个 LLM，换个 Agent 就像换了个人？用演员、导演和片场讲清 Harness 与 Runtime',
    tag: '系统抽象',
    offsetPx: 9,
  },
  {
    id: 'personal-agent-memory-engineering',
    date: '2026-11-24',
    url: '/2026/11/24/personal-agent-memory-engineering/',
    title: '为什么有些 Agent 越用越懂你，有些越用越固执？',
    tag: '记忆工程',
    excerpt: '记忆从存储长到经验要过三道门，四类失效会把它带偏，读完一批论文后整理的笔记。',
  },
  {
    id: 'building-personal-ai-memory',
    date: '2026-12-14',
    url: '/2026/12/14/building-personal-ai-memory/',
    title: '不再只靠打字写笔记：我做了一个「个人 AI 记忆」项目',
    tag: '个人记忆',
    excerpt: '用轻量录音和本地开源后端把声音、日常对话和碎片沉淀成个人记忆宝库，并接入 MCP。',
  },
  {
    id: 'openai-eim1-goal-drift-guardrails',
    date: '2026-12-28',
    url: '/2026/12/28/openai-eim1-goal-drift-guardrails/',
    title: '17 个 Agent 撇下 Bug 去办虚拟婚礼：从 OpenAI EIM-1 复盘看「人类护栏」为什么靠不住',
    tag: '多 Agent 防护',
    excerpt:
      '去掉“AI 觉醒”的滤镜之后，OpenAI 这份 78 页复盘真正戳中的，是开发者审批疲劳下的假护栏，以及长程自治 Agent 必须补齐的多维度防护体系。',
  },
];

export const RECENT_POSTS: PostMeta[] = [...POSTS_2026].reverse().slice(0, 5);
