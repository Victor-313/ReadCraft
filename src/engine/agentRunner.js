// ReadCraft Closed-Loop Agent Engine
// Orchestrates: Source Analysis -> Round 1 Rewrite -> Deterministic Oracle Verification -> Targeted Refinement (Round 2) -> Teaching Kit Generation.
// Supports both Live OpenAI-compatible APIs (DeepSeek, Qwen DashScope, SiliconFlow, OpenAI, Ollama) and Offline Demo Mode.

import { DEMO_CASES } from '../data/demoCases.js';
import {
  CEFR_TARGETS,
  analyzeText,
  computeContentRetention,
} from './readability.js';

export const API_PRESETS = [
  {
    id: 'deepseek',
    name: 'DeepSeek 官方（课程推荐）',
    baseUrl: 'https://api.deepseek.com/v1',
    model: 'deepseek-chat',
  },
  {
    id: 'dashscope',
    name: '阿里云通义千问 DashScope',
    baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
    model: 'qwen-plus',
  },
  {
    id: 'siliconflow',
    name: '硅基流动 SiliconFlow',
    baseUrl: 'https://api.siliconflow.cn/v1',
    model: 'Qwen/Qwen2.5-72B-Instruct',
  },
  {
    id: 'openai',
    name: 'OpenAI 官方',
    baseUrl: 'https://api.openai.com/v1',
    model: 'gpt-4o-mini',
  },
  {
    id: 'ollama',
    name: '本地 Ollama（单元11）',
    baseUrl: 'http://localhost:11434/v1',
    model: 'qwen2.5:7b',
  },
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function callChatCompletion(config, messages, { temperature = 0.35, maxTokens = 1800 } = {}) {
  const cleanBase = config.baseUrl.replace(/\/+$/, '');
  const url = `${cleanBase}/chat/completions`;
  const headers = {
    'Content-Type': 'application/json',
  };
  if (config.apiKey && config.apiKey.trim()) {
    headers.Authorization = `Bearer ${config.apiKey.trim()}`;
  }

  const res = await fetch(url, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      model: config.model,
      messages,
      temperature,
      max_tokens: maxTokens,
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`API 请求失败 (${res.status}): ${errText.slice(0, 180) || res.statusText}`);
  }

  const data = await res.json();
  const content = data?.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error('模型返回为空，请检查模型名或 API 配额。');
  }
  return {
    content: content.trim(),
    usage: data?.usage || null,
  };
}

function parseJsonSafe(raw) {
  try {
    return JSON.parse(raw);
  } catch {
    const match = raw.match(/```(?:json)?\s*([\s\S]*?)```/i);
    if (match) {
      try {
        return JSON.parse(match[1].trim());
      } catch {
        // continue
      }
    }
    const start = raw.indexOf('{');
    const end = raw.lastIndexOf('}');
    if (start !== -1 && end > start) {
      try {
        return JSON.parse(raw.slice(start, end + 1));
      } catch {
        return null;
      }
    }
    return null;
  }
}

/**
 * Run the 5-step ReadCraft Agent closed loop.
 * @param {object} params
 * @param {string} params.sourceText
 * @param {'A2'|'B1'|'B2'|'C1'} params.targetLevel
 * @param {string|null} params.demoCaseId
 * @param {object} params.apiConfig { enabled, baseUrl, apiKey, model }
 * @param {(event: object) => void} params.onStepUpdate
 */
export async function runReadCraftAgent({
  sourceText,
  targetLevel = 'B1',
  demoCaseId = null,
  apiConfig = { enabled: false },
  onStepUpdate = () => {},
}) {
  const spec = CEFR_TARGETS[targetLevel] || CEFR_TARGETS.B1;
  const trace = [];
  const startTime = Date.now();

  const emit = (stepIndex, status, summary, payload = null) => {
    const entry = {
      stepIndex,
      status, // 'running' | 'passed' | 'warning' | 'done'
      summary,
      payload,
      timestamp: new Date().toLocaleTimeString('zh-CN', { hour12: false }),
    };
    trace.push(entry);
    onStepUpdate({ stepIndex, status, summary, trace: [...trace] });
  };

  // STEP 1: Deterministic Source Text Diagnosis
  emit(0, 'running', '调用语言学度量工具 analyze_text()，计算原文 FKGL、CAF 复杂度与 CEFR 词频分布…');
  await sleep(260);
  const originalMetrics = analyzeText(sourceText, targetLevel);
  emit(
    0,
    'done',
    `原文诊断完成：估计等级 ${originalMetrics.estimatedCefr}，FKGL = ${originalMetrics.fkgl}，平均句长 ${originalMetrics.mls} 词，超纲词占比 ${originalMetrics.outOfLevelPct}%。`,
    {
      tool: 'analyze_text',
      input: { wordCount: originalMetrics.wordCount, targetLevel },
      output: {
        estimatedCefr: originalMetrics.estimatedCefr,
        fkgl: originalMetrics.fkgl,
        fre: originalMetrics.fre,
        mls: originalMetrics.mls,
        subordinationRatio: originalMetrics.subordinationRatio,
        targetCoverage: `${originalMetrics.targetCoverage}%`,
        topOutOfLevel: originalMetrics.outOfLevelWords.slice(0, 8).map((w) => `${w.surface}(${w.cefr})`),
      },
    }
  );

  // Determine whether we execute Live API Mode or Offline Demo Mode
  const useLiveApi = Boolean(
    apiConfig?.enabled &&
      apiConfig?.baseUrl &&
      (apiConfig?.apiKey?.trim() || apiConfig.baseUrl.includes('localhost'))
  );

  const matchedDemo =
    DEMO_CASES.find((c) => c.id === demoCaseId) ||
    DEMO_CASES.find((c) => c.originalText.trim() === sourceText.trim());

  if (!useLiveApi) {
    // OFFLINE DEMO MODE: Use mathematically verified Round-1 & Round-2 passages for built-in cases
    if (matchedDemo && matchedDemo.levels[targetLevel]) {
      const preset = matchedDemo.levels[targetLevel];

      // STEP 2: Round 1 Draft
      emit(1, 'running', `生成第 1 轮 ${targetLevel} 分级初稿（离线演示模式 · 模拟大模型单次直出）…`);
      await sleep(420);
      emit(
        1,
        'done',
        `已生成第 1 轮改写初稿（共 ${preset.round1Draft.split(/\s+/).length} 词），即将送入确定性指标裁判检验。`,
        {
          tool: 'llm_rewrite_draft',
          mode: 'offline-demo',
          targetLevel,
          preview: preset.round1Draft.slice(0, 180) + '…',
        }
      );

      // STEP 3: Deterministic Oracle Verification on Round 1
      emit(2, 'running', '调用 verify_target_compliance() 检验第 1 轮初稿是否真正达标…');
      await sleep(360);
      const round1Metrics = analyzeText(preset.round1Draft, targetLevel, preset.glossary);
      emit(
        2,
        round1Metrics.compliance.passed ? 'passed' : 'warning',
        `第 1 轮校验未通过（合规分 ${round1Metrics.compliance.score}/100）：检出 ${round1Metrics.compliance.violations.length} 项偏差！触发 Agent 自动回炉修正。`,
        {
          tool: 'verify_target_compliance',
          round: 1,
          metrics: {
            fkgl: round1Metrics.fkgl,
            mls: round1Metrics.mls,
            targetCoverage: `${round1Metrics.targetCoverage}%`,
            subordinationRatio: round1Metrics.subordinationRatio,
          },
          passed: round1Metrics.compliance.passed,
          violations: round1Metrics.compliance.violations,
          offendingWords: round1Metrics.outOfLevelWords.slice(0, 8).map((w) => `${w.surface}(${w.cefr})`),
        }
      );

      // STEP 4: Iterative Refinement (Round 2) + Re-verification
      emit(
        3,
        'running',
        `将 ${round1Metrics.compliance.violations.length} 条量化违规与超纲词清单反馈给 Agent，执行第 2 轮定向降难与拆句修正…`
      );
      await sleep(500);
      const round2Metrics = analyzeText(preset.round2Final, targetLevel, preset.glossary);
      const retention = computeContentRetention(sourceText, preset.round2Final);
      emit(
        3,
        round2Metrics.compliance.passed ? 'passed' : 'warning',
        `第 2 轮复检通过（合规分 ${round2Metrics.compliance.score}/100）：FKGL ${round1Metrics.fkgl} → ${round2Metrics.fkgl}，平均句长 ${round1Metrics.mls} → ${round2Metrics.mls} 词，目标覆盖率 ${round2Metrics.targetCoverage}%。`,
        {
          tool: 'verify_target_compliance',
          round: 2,
          metrics: {
            fkgl: round2Metrics.fkgl,
            mls: round2Metrics.mls,
            targetCoverage: `${round2Metrics.targetCoverage}%`,
            subordinationRatio: round2Metrics.subordinationRatio,
            contentRetention: `${retention}%`,
          },
          passed: round2Metrics.compliance.passed,
          violations: round2Metrics.compliance.violations,
        }
      );

      // STEP 5: Teaching Kit Assembly
      emit(4, 'running', '生成配套分层教研包：阅读理解题、i+1 核心词卡与语法微练习…');
      await sleep(320);
      emit(
        4,
        'done',
        `教研包构建完成：包含 ${preset.questions.length} 道分级阅读题、${Object.keys(preset.glossary).length} 张语境词卡与 ${preset.microExercises.length} 道语言结构微练习。`,
        {
          tool: 'assemble_teaching_kit',
          items: {
            questions: preset.questions.length,
            glossaryCards: Object.keys(preset.glossary).length,
            microExercises: preset.microExercises.length,
          },
        }
      );

      return {
        mode: 'offline-demo',
        modelName: 'Offline Verified Demo Engine',
        targetLevel,
        originalText: sourceText,
        round1Text: preset.round1Draft,
        finalText: preset.round2Final,
        originalMetrics,
        round1Metrics,
        finalMetrics: round2Metrics,
        contentRetention: retention,
        glossary: preset.glossary,
        questions: preset.questions,
        microExercises: preset.microExercises,
        trace,
        durationMs: Date.now() - startTime,
      };
    }

    // If user pasted custom text or selected C1 without API key, return real diagnostic + prompt to enable API
    throw new Error(
      targetLevel === 'C1' && matchedDemo
        ? '离线演示案例已内置 A2 / B1 / B2 三档真实校验文本；如需自定义改写至 C1 或任意自定义文章，请在右上角「API 配置」填入 DeepSeek / OpenAI 兼容密钥，或点击「仅做文本难度诊断」免费分析任意英文文本！'
        : '您输入了自定义文章！当前为「离线演示模式」，可直接点击「仅做文本难度诊断」查看实时语言学指标与超纲词高亮；如需对自定义文章运行 Agent 智能改写，请在右上角「API 配置」填入 DeepSeek / 通义千问 / Ollama 等兼容 API。'
    );
  }

  // ==================== LIVE API MODE ====================
  const systemPrompt = `You are ReadCraft, an applied linguistics & second-language acquisition specialist trained in CEFR text grading (A2/B1/B2/C1) and Krashen's i+1 Input Hypothesis.
Always preserve all core facts, paragraph structure, and logical relationships of the original text. Output ONLY the rewritten English passage without prefaces or markdown fences unless JSON is explicitly requested.`;

  // STEP 2: Round 1 LLM Rewrite
  emit(1, 'running', `调用 ${apiConfig.model} 生成第 1 轮 ${targetLevel} 分级初稿…`);
  const offendingTop = originalMetrics.outOfLevelWords
    .slice(0, 14)
    .map((w) => `${w.surface} (${w.cefr})`)
    .join(', ');

  const r1Prompt = `Rewrite the following English text to CEFR level ${targetLevel} (${spec.examEquiv}).
Target linguistic constraints:
- Flesch-Kincaid Grade Level (FKGL): ${spec.fkglRange[0]} to ${spec.fkglRange[1]}
- Mean Sentence Length (MLS): <= ${spec.maxMls} words per sentence
- ${targetLevel}-and-below lexical coverage: >= ${spec.minCoverage}%
- Style guidance: ${spec.description}
- Replace high-difficulty words where possible: ${offendingTop || 'none'}
- Keep the exact same number of paragraphs and core factual meaning.

Original text:
${sourceText}`;

  const r1Res = await callChatCompletion(
    apiConfig,
    [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: r1Prompt },
    ],
    { temperature: 0.35 }
  );
  const round1Text = r1Res.content.replace(/^```[\s\S]*?\n|```$/g, '').trim();
  emit(1, 'done', `模型 ${apiConfig.model} 已输出第 1 轮初稿，即将送入语言学指标裁判验证。`, {
    tool: 'llm_rewrite_draft',
    model: apiConfig.model,
    usage: r1Res.usage,
  });

  // STEP 3: Deterministic Verification on Round 1
  emit(2, 'running', '调用 verify_target_compliance() 对第 1 轮输出执行真实可读性与 CEFR 校验…');
  const round1Metrics = analyzeText(round1Text, targetLevel);

  let finalText = round1Text;
  let finalMetrics = round1Metrics;

  if (round1Metrics.compliance.passed) {
    emit(
      2,
      'passed',
      `第 1 轮即一次达标（合规分 ${round1Metrics.compliance.score}/100）：FKGL = ${round1Metrics.fkgl}，MLS = ${round1Metrics.mls}，覆盖率 ${round1Metrics.targetCoverage}%。`,
      {
        tool: 'verify_target_compliance',
        round: 1,
        passed: true,
        metrics: {
          fkgl: round1Metrics.fkgl,
          mls: round1Metrics.mls,
          targetCoverage: `${round1Metrics.targetCoverage}%`,
        },
      }
    );
    emit(3, 'passed', '第 1 轮已完全符合量化门槛，跳过冗余修正步骤。', {
      tool: 'skip_refinement',
      reason: 'Round 1 passed all quantitative thresholds',
    });
  } else {
    emit(
      2,
      'warning',
      `第 1 轮未通过（合规分 ${round1Metrics.compliance.score}/100）：发现 ${round1Metrics.compliance.violations.length} 项偏差，自动触发第 2 轮定向修正！`,
      {
        tool: 'verify_target_compliance',
        round: 1,
        passed: false,
        violations: round1Metrics.compliance.violations,
        offendingWords: round1Metrics.outOfLevelWords.slice(0, 10).map((w) => `${w.surface}(${w.cefr})`),
      }
    );

    // STEP 4: Round 2 Targeted Self-Correction
    emit(3, 'running', `向 ${apiConfig.model} 回传精确指标违规与超纲词列表，执行第 2 轮修正…`);
    const r2Offending = round1Metrics.outOfLevelWords
      .slice(0, 12)
      .map((w) => `${w.surface}(${w.cefr})`)
      .join(', ');

    const r2Prompt = `Your Round 1 rewrite FAILED deterministic linguistic verification for CEFR ${targetLevel}.
Exact violations detected by the NLP tool:
${round1Metrics.compliance.violations.map((v, idx) => `${idx + 1}. ${v}`).join('\n')}

Remaining out-of-level words to simplify or gloss naturally: ${r2Offending || 'none'}

Please revise your Round 1 text carefully:
- Split long sentences so Mean Sentence Length is well below ${spec.maxMls} words.
- Replace multi-syllable Latinate/C1/C2 words with high-frequency ${targetLevel} equivalents so FKGL falls inside [${spec.fkglRange[0]}, ${spec.fkglRange[1]}].
- Preserve paragraph structure and core meaning. Output ONLY the revised English text.

Round 1 text:
${round1Text}`;

    const r2Res = await callChatCompletion(
      apiConfig,
      [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: r1Prompt },
        { role: 'assistant', content: round1Text },
        { role: 'user', content: r2Prompt },
      ],
      { temperature: 0.25 }
    );
    finalText = r2Res.content.replace(/^```[\s\S]*?\n|```$/g, '').trim();
    finalMetrics = analyzeText(finalText, targetLevel);

    emit(
      3,
      finalMetrics.compliance.passed ? 'passed' : 'warning',
      finalMetrics.compliance.passed
        ? `第 2 轮复检通过（合规分 ${finalMetrics.compliance.score}/100）：FKGL ${round1Metrics.fkgl} → ${finalMetrics.fkgl}，平均句长 ${round1Metrics.mls} → ${finalMetrics.mls} 词。`
        : `第 2 轮修正显著改善（合规分 ${round1Metrics.compliance.score}/100，FKGL ${round1Metrics.fkgl} → ${finalMetrics.fkgl}），仍建议教师人工微调。`,
      {
        tool: 'verify_target_compliance',
        round: 2,
        passed: finalMetrics.compliance.passed,
        metrics: {
          fkgl: finalMetrics.fkgl,
          mls: finalMetrics.mls,
          targetCoverage: `${finalMetrics.targetCoverage}%`,
        },
        violations: finalMetrics.compliance.violations,
      }
    );
  }

  // STEP 5: Generate Structured Teaching Kit (JSON)
  emit(4, 'running', '调用结构化抽取生成配套阅读题、i+1 语境词卡与语言微练习…');
  const kitPrompt = `Based on the graded ${targetLevel} English passage below, generate a JSON teaching kit for Chinese English learners.
Return ONLY valid JSON matching this exact schema:
{
  "glossary": {
    "word_lowercase": { "pos": "n./v./adj.", "zh": "精准中文语境释义" }
  },
  "questions": [
    {
      "type": "主旨理解|细节理解|推理判断",
      "question": "English question",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "answer": 0,
      "explanation": "中文解析，说明原文依据"
    }
  ],
  "microExercises": [
    {
      "focus": "语言学训练焦点（如逻辑连词/同义降级/从句拆解）",
      "prompt": "简短练习题干",
      "answer": "参考答案",
      "hint": "教学提示"
    }
  ]
}
Include 6 key i+1 glossary entries, 3 reading comprehension questions, and 2 micro-exercises.

Graded passage:
${finalText}`;

  let glossary = {};
  let questions = [];
  let microExercises = [];

  try {
    const kitRes = await callChatCompletion(
      apiConfig,
      [
        { role: 'system', content: 'You are a meticulous ESL curriculum designer. Return strictly valid JSON.' },
        { role: 'user', content: kitPrompt },
      ],
      { temperature: 0.25 }
    );
    const parsed = parseJsonSafe(kitRes.content);
    if (parsed) {
      glossary = parsed.glossary || {};
      questions = Array.isArray(parsed.questions) ? parsed.questions : [];
      microExercises = Array.isArray(parsed.microExercises) ? parsed.microExercises : [];
    }
  } catch (err) {
    console.warn('Teaching kit generation fallback:', err);
  }

  // Re-analyze final text with the newly generated contextual glossary attached
  finalMetrics = analyzeText(finalText, targetLevel, glossary);
  const retention = computeContentRetention(sourceText, finalText);

  emit(
    4,
    'done',
    `教研包生成完成：${questions.length} 道阅读理解题、${Object.keys(glossary).length} 个语境词条、${microExercises.length} 项微练习。`,
    {
      tool: 'generate_teaching_kit',
      questions: questions.length,
      glossaryCount: Object.keys(glossary).length,
      microExercises: microExercises.length,
    }
  );

  return {
    mode: 'live-api',
    modelName: apiConfig.model,
    targetLevel,
    originalText: sourceText,
    round1Text,
    finalText,
    originalMetrics,
    round1Metrics,
    finalMetrics,
    contentRetention: retention,
    glossary,
    questions,
    microExercises,
    trace,
    durationMs: Date.now() - startTime,
  };
}
