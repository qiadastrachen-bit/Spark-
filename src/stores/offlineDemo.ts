import type { ChainNode, ChatMessage, Draft, InspirationItem, PointsTransaction, Project } from '../types';

const nodeId = () => `node-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
const msgId = () => `msg-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

export function buildDefaultChain(spark: string): ChainNode[] {
  const theme = spark.trim().slice(0, 40) || '你的火花';
  return [
    {
      id: nodeId(),
      section: '开场钩子',
      script: `（固定中景）用平静语气说出与「${theme}」相关的离谱开场白，最后一句突然压低声音制造反差。`,
      laughPoints: ['平静语气 + 离谱内容的反差'],
      discussHooks: ['"你有没有遇到过类似的事？"'],
      musicList: ['轻快流行 0.8x 变调，营造吐槽氛围'],
      performances: ['前半段面无表情，后半段瞪眼+手势夸张'],
      shotNotesList: ['开场中景 → 关键词落点时快速推脸特写'],
    },
    {
      id: nodeId(),
      section: '冲突升级',
      script: `分饰两个角色或切换两个场景，围绕「${theme}」把矛盾推到观众能共情的程度。`,
      laughPoints: ['同一人的双面反差，或身份错位'],
      discussHooks: ['"你更站哪一边？"'],
      musicList: ['BPM 120+ 电子节奏，台词密集时加速'],
      performances: ['分饰：左边缩肩嘀咕，右边自信挑眉'],
      shotNotesList: ['分屏或快速跳切，用门框/物品分割两个世界'],
    },
    {
      id: nodeId(),
      section: '高潮反转',
      script: '在观众以为结局已定的时候，用一条消息/一句话/一个动作完成反转。',
      laughPoints: ['反转再反转：预期被彻底推翻'],
      discussHooks: ['"如果是你，你会怎么办？"'],
      musicList: ['突然切断 BGM，只剩环境音 2-3 秒后爆笑音效'],
      performances: ['定格 2 秒 → 崩溃/狂笑/呆滞三选一'],
      shotNotesList: ['消息特写与表情特写快速切换'],
    },
    {
      id: nodeId(),
      section: '留钩结尾',
      script: `用一句没说完的话或「下期预告」把「${theme}」推到更荒诞的层级，黑屏留字。`,
      laughPoints: ['把荒诞推向极致，语无伦次制造喜剧'],
      discussHooks: ['"所以你最后到底怎么办？"催更弹幕'],
      musicList: ['怀旧金曲加速版 + 复古滤镜'],
      performances: ['瘫→坐起→语无伦次→定格直视镜头'],
      shotNotesList: ['最后一帧黑屏 + 白字下期预告'],
    },
  ];
}

export function mockSparkWelcome(spark: string): ChatMessage {
  return {
    id: msgId(),
    role: 'assistant',
    content:
      `好的，你的火花是「${spark.trim()}」。我来帮你展开成可拍脚本。` +
      '首先想确认：这个设定下，你想突出哪种情绪？比如「荒诞搞笑」「扎心共鸣」「爽文反转」？',
    type: 'question',
  };
}

export function mockSparkReply(spark: string, userMessage: string, turn: number): ChatMessage {
  if (turn <= 1) {
    return {
      id: msgId(),
      role: 'assistant',
      content:
        `明白了。基于「${spark.trim()}」和你的回答「${userMessage.trim()}」，` +
        '下一个关键：观众第一眼应该代入哪个角色？本人、旁观者，还是被整的那个人？',
      type: 'question',
    };
  }
  return {
    id: msgId(),
    role: 'assistant',
    content:
      '信息够了。我已经按 60 秒四段式生成了链式脚本——每段含笑点、分镜、配乐和演绎要点。' +
      '你可以逐段滑动编辑，满意后导出完整脚本到草稿。',
    type: 'suggestion',
  };
}

export function runSparkGuideOffline(
  spark: string,
  chatHistory: ChatMessage[],
  basketItems: InspirationItem[]
): { message: ChatMessage; shouldGenerateNodes: boolean; nodes: ChainNode[] | null; cost: number } {
  const userTurns = chatHistory.filter((m) => m.role === 'user').length;

  if (userTurns === 0) {
    return { message: mockSparkWelcome(spark), shouldGenerateNodes: false, nodes: null, cost: 8 };
  }

  const lastUserMsg =
    [...chatHistory].reverse().find((m) => m.role === 'user')?.content || spark;

  if (userTurns >= 2) {
    const nodes = buildDefaultChain(spark);
    if (basketItems.length > 0) {
      nodes[0].discussHooks.unshift(`融入灵感：${basketItems[0].title}`);
    }
    return {
      message: mockSparkReply(spark, lastUserMsg, userTurns),
      shouldGenerateNodes: true,
      nodes,
      cost: 8,
    };
  }

  return {
    message: mockSparkReply(spark, lastUserMsg, Math.max(userTurns, 1)),
    shouldGenerateNodes: false,
    nodes: null,
    cost: 8,
  };
}

export function runPlotToChainOffline(
  plotText: string,
  basketItems: InspirationItem[]
): { nodes: ChainNode[]; cost: number } {
  const nodes = buildDefaultChain(plotText.slice(0, 30));
  if (plotText.length > 80) {
    nodes[0].script = plotText.slice(0, 200) + (plotText.length > 200 ? '...' : '');
  }
  if (basketItems.length > 0) {
    nodes[1].laughPoints.unshift(`结合灵感篮：${basketItems.map((i) => i.title).slice(0, 2).join('、')}`);
  }
  return { nodes, cost: 10 };
}

export function createLocalProject(
  title: string,
  mode: 'spark' | 'plot',
  pickedInspirationIds: string[],
  nodes: ChainNode[] = []
): Project {
  return {
    id: `local-${Date.now()}`,
    title,
    mode,
    pickedInspirationIds,
    nodes,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    exported: false,
  };
}

export function exportLocalDraft(project: Project): Draft {
  return {
    id: project.id,
    title: project.title,
    preview:
      project.nodes[0]?.script.slice(0, 80) + (project.nodes[0]?.script.length > 80 ? '...' : '') ||
      '预览脚本',
    updatedAt: Date.now(),
    nodeCount: project.nodes.length,
    nodes: project.nodes,
  };
}

export function mockRecharge(points: number): { points: number; transaction: PointsTransaction } {
  const transaction: PointsTransaction = {
    id: `tx-${Date.now()}`,
    amount: 50,
    reason: 'Demo充值',
    timestamp: Date.now(),
  };
  return { points: points + 50, transaction };
}

export interface CommentCategory {
  label: string;
  count: number;
  examples: string[];
  suggestion: string;
}

export function mockCommentParse(videoUrl: string): { categories: CommentCategory[]; totalComments: number } {
  const urlHint = videoUrl.trim() || '未知链接';
  const categories: CommentCategory[] = [
    {
      label: '共鸣吐槽',
      count: 128,
      examples: ['演我精神状态', '太真实了', '这不就是我吗'],
      suggestion: '可设计分饰多人格/多角色，让观众自选代入对象',
    },
    {
      label: '催更系列',
      count: 89,
      examples: ['求后续！！', '蹲第二期', '别停啊'],
      suggestion: '结尾留钩 + 固定系列名，强化连续剧感',
    },
    {
      label: '演技认可',
      count: 56,
      examples: ['第二个不像演的', '演技炸裂', '眼神绝了'],
      suggestion: '某一角色逐渐「失控」比全程夸张更有张力',
    },
    {
      label: '剧情讨论',
      count: 42,
      examples: ['如果是你怎么办', '逻辑漏洞？', '伏笔在哪'],
      suggestion: '讨论钩子写进链式节点 discussHooks 字段',
    },
  ];
  if (urlHint.includes('相亲') || urlHint.includes('老板')) {
    categories[0].count += 20;
  }
  return { categories, totalComments: categories.reduce((sum, c) => sum + c.count, 0) + 31 };
}
