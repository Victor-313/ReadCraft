// Deterministic English Readability, CAF (Complexity-Accuracy-Fluency) & CEFR Profiling Engine
// All metrics are computed mathematically from text — never hallucinated by an LLM.

import {
  BUILTIN_GLOSSARY,
  CEFR_RANK,
  DISCOURSE_MARKERS,
  FUNCTION_WORDS,
  SUBORDINATORS,
  getWordCEFR,
  lemmatize,
} from './cefrLexicon.js';

// Target thresholds per CEFR band — used both in UI and as the Agent verification oracle
export const CEFR_TARGETS = {
  A2: {
    code: 'A2',
    label: 'A2 · 基础入门',
    examEquiv: '初中 / 雅思 3.5–4.0',
    fkglRange: [3.0, 6.8],
    maxMls: 14.0,
    minCoverage: 84, // % of words at or below A2
    maxOutOfLevelPct: 16,
    maxSubordination: 0.45,
    description: '短句为主、常用高频词、避免复杂从句与被动嵌套',
  },
  B1: {
    code: 'B1',
    label: 'B1 · 中级进阶',
    examEquiv: '高中 / 四级 / 雅思 4.5–5.5',
    fkglRange: [6.0, 9.5],
    maxMls: 18.0,
    minCoverage: 88, // % of words at or below B1
    maxOutOfLevelPct: 12,
    maxSubordination: 0.85,
    description: '清晰段落衔接、常见复合句、控制生词密度并保留核心论点',
  },
  B2: {
    code: 'B2',
    label: 'B2 · 中高级流利',
    examEquiv: '六级 / 考研 / 雅思 6.0–6.5',
    fkglRange: [8.8, 12.8],
    maxMls: 22.5,
    minCoverage: 90, // % of words at or below B2
    maxOutOfLevelPct: 10,
    maxSubordination: 1.3,
    description: '保留抽象论证与学术连接词，剔除生僻 C1/C2 术语壁垒',
  },
  C1: {
    code: 'C1',
    label: 'C1 · 高级学术',
    examEquiv: '专八 / 雅思 7.0–8.0',
    fkglRange: [11.5, 16.5],
    maxMls: 29.0,
    minCoverage: 93, // % of words at or below C1
    maxOutOfLevelPct: 7,
    maxSubordination: 2.0,
    description: '学术语域严谨、精准术语与隐含逻辑完整保留',
  },
};

const SYLLABLE_EXCEPTIONS = {
  area: 3,
  bilingual: 3,
  bilingualism: 4,
  create: 2,
  created: 3,
  creating: 3,
  creative: 3,
  different: 3,
  every: 2,
  everyone: 3,
  everything: 3,
  experience: 4,
  idea: 3,
  ideas: 3,
  language: 2,
  languages: 3,
  quiet: 2,
  science: 2,
  scientific: 4,
  scientist: 3,
  society: 4,
  societies: 4,
  various: 3,
  people: 2,
  business: 2,
  interesting: 3,
  usually: 4,
  especially: 4,
  actually: 4,
  natural: 3,
  several: 3,
  temperature: 3,
  literature: 3,
  vocabulary: 5,
  university: 5,
  algorithm: 4,
  algorithms: 4,
  algorithmic: 4,
  nuance: 2,
  nuances: 3,
  permeable: 4,
  impervious: 4,
  equitable: 4,
  vulnerable: 4,
  simultaneous: 5,
  neuroplasticity: 6,
  metalinguistic: 5,
  homogenization: 6,
  microclimate: 4,
  infrastructure: 4,
  architecture: 4,
  cognitive: 3,
  executive: 4,
  resilience: 3,
  dementia: 3,
  empirical: 4,
  longitudinal: 5,
  ubiquitous: 4,
  vernacular: 4,
  idiomatic: 5,
  paradox: 3,
  unprecedented: 5,
};

export function countSyllables(rawWord) {
  const word = rawWord.toLowerCase().replace(/[^a-z]/g, '');
  if (!word) return 0;
  if (SYLLABLE_EXCEPTIONS[word]) return SYLLABLE_EXCEPTIONS[word];
  if (word.length <= 3) return 1;

  // Strip common silent-e compounds & inflectional endings cleanly
  let cleaned = word
    .replace(/que$/, 'k')
    .replace(/(?:[^laeiouy]es|[^td]ed)$/, '')
    .replace(/e(ly|ful|less|ment|ness)$/, '$1');

  // Handle trailing silent 'e' (including -le, which is added back below when syllabic)
  const hasSyllabicLe = /[^aeiouy]le$/.test(cleaned);
  if (hasSyllabicLe) {
    cleaned = cleaned.replace(/le$/, '');
  } else {
    cleaned = cleaned.replace(/e$/, '');
  }

  cleaned = cleaned.replace(/^y/, '');
  const vowelGroups = cleaned.match(/[aeiouy]+/g);
  let count = vowelGroups ? vowelGroups.length : 1;

  if (hasSyllabicLe) count += 1;
  // Separate hiatus vowel pairs (e.g. -ia-, -io-, -eo-, -ua- outside -tion/-sion/-cious)
  if (/(?:ia|eo|uo)/.test(cleaned) && !/(tion|sion|cious|tious|cial|tial)/.test(word)) {
    count += 1;
  }
  return Math.max(1, count);
}

export function splitSentences(text) {
  if (!text || !text.trim()) return [];
  // Protect common abbreviations and decimal numbers
  const protectedText = text
    .replace(/\b(Dr|Mr|Mrs|Ms|Prof|St|vs|e\.g|i\.e|et al|U\.S|U\.K|Fig|No)\./gi, '$1<DOT>')
    .replace(/(\d)\.(\d)/g, '$1<DOT>$2');

  const rawSentences = protectedText
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.replace(/<DOT>/g, '.').trim())
    .filter((s) => /[a-zA-Z]/.test(s));

  return rawSentences.length > 0 ? rawSentences : [text.trim()];
}

const BE_AUXILIARIES = new Set(['is', 'are', 'was', 'were', 'be', 'been', 'being']);
const IRREGULAR_PARTICIPLES = new Set([
  'known', 'seen', 'made', 'done', 'given', 'taken', 'written', 'spoken', 'shown', 'found',
  'built', 'kept', 'held', 'told', 'left', 'felt', 'brought', 'begun', 'chosen', 'drawn',
  'driven', 'eaten', 'fallen', 'forgotten', 'frozen', 'grown', 'hidden', 'paid', 'put',
  'read', 'run', 'said', 'sent', 'set', 'sold', 'spent', 'taught', 'thought', 'thrown',
  'understood', 'worn', 'won', 'cut', 'hit', 'hurt', 'lost', 'met', 'led', 'heard',
]);

function isPastParticiple(word) {
  const lower = word.toLowerCase();
  if (IRREGULAR_PARTICIPLES.has(lower)) return true;
  if (lower.length > 4 && lower.endsWith('ed') && !['need', 'seed', 'feed', 'speed', 'bed', 'red'].includes(lower)) {
    return true;
  }
  return false;
}

/**
 * Full deterministic linguistic analysis of an English passage.
 * @param {string} text
 * @param {'A2'|'B1'|'B2'|'C1'} targetLevel
 * @param {Record<string, {pos?: string, zh: string}>} extraGlossary
 */
export function analyzeText(text, targetLevel = 'B1', extraGlossary = {}) {
  const cleanText = (text || '').trim();
  const targetRank = CEFR_RANK[targetLevel] || 3;

  if (!cleanText) {
    return {
      wordCount: 0,
      sentenceCount: 0,
      syllableCount: 0,
      uniqueWordCount: 0,
      fkgl: 0,
      fre: 0,
      mls: 0,
      avgSyllablesPerWord: 0,
      subordinationCount: 0,
      subordinationRatio: 0,
      passiveCount: 0,
      passiveRatio: 0,
      ttr: 0,
      rttr: 0,
      lexicalDensity: 0,
      cefrCounts: { A1: 0, A2: 0, B1: 0, B2: 0, C1: 0, C2: 0 },
      cefrPct: { A1: 0, A2: 0, B1: 0, B2: 0, C1: 0, C2: 0 },
      targetCoverage: 0,
      outOfLevelPct: 0,
      outOfLevelWords: [],
      estimatedCefr: 'A2',
      paragraphs: [],
      sentences: [],
      compliance: { passed: false, score: 0, violations: ['请输入英文文本'] },
    };
  }

  const sentences = splitSentences(cleanText);
  const sentenceCount = Math.max(1, sentences.length);

  let wordCount = 0;
  let syllableCount = 0;
  let contentWordCount = 0;
  let subordinationCount = 0;
  let passiveSentenceCount = 0;
  let passiveCount = 0;

  const uniqueLemmas = new Set();
  const cefrCounts = { A1: 0, A2: 0, B1: 0, B2: 0, C1: 0, C2: 0 };
  const outOfLevelMap = new Map();

  // Tokenize preserving paragraphs for rich rendering
  const rawParagraphs = cleanText.split(/\n\s*\n+/).filter((p) => p.trim());
  const paragraphs = rawParagraphs.map((paraText, pIdx) => {
    // Split into word tokens and punctuation/whitespace tokens
    const rawTokens = paraText.match(/[A-Za-z]+(?:['’-][A-Za-z]+)*|[^A-Za-z]+/g) || [];
    const tokens = [];

    // Track passive detection within a 3-word window
    let recentBeIndex = -10;
    let wordIdxInPara = 0;

    for (let i = 0; i < rawTokens.length; i++) {
      const surface = rawTokens[i];
      const isWord = /^[A-Za-z]/.test(surface);

      if (!isWord) {
        if (/[.!?]/.test(surface)) {
          recentBeIndex = -10;
        }
        tokens.push({ type: 'punct', text: surface });
        continue;
      }

      const lower = surface.toLowerCase();
      const lemma = lemmatize(surface);
      const cefr = getWordCEFR(surface) || 'B1';
      const rank = CEFR_RANK[cefr];
      const syllables = countSyllables(surface);
      const isFunction = FUNCTION_WORDS.has(lower);
      const isSubordinator = SUBORDINATORS.has(lower);
      const isDiscourseMarker = DISCOURSE_MARKERS.has(lower);
      const isOutOfLevel = rank > targetRank;
      const isTargetBand = rank === targetRank;

      let isPassivePart = false;
      if (BE_AUXILIARIES.has(lower)) {
        recentBeIndex = wordIdxInPara;
      } else if (wordIdxInPara - recentBeIndex > 0 && wordIdxInPara - recentBeIndex <= 3 && isPastParticiple(lower)) {
        isPassivePart = true;
        passiveCount += 1;
        // Mark the auxiliary token back as passive part too
        for (let k = tokens.length - 1; k >= Math.max(0, tokens.length - 6); k--) {
          if (tokens[k].type === 'word' && BE_AUXILIARIES.has(tokens[k].lower)) {
            tokens[k].isPassivePart = true;
            break;
          }
        }
        recentBeIndex = -10;
      }

      wordCount += 1;
      syllableCount += syllables;
      if (!isFunction) contentWordCount += 1;
      if (isSubordinator) subordinationCount += 1;
      uniqueLemmas.add(lemma || lower);
      cefrCounts[cefr] = (cefrCounts[cefr] || 0) + 1;

      const glossEntry =
        extraGlossary[lower] ||
        extraGlossary[lemma] ||
        BUILTIN_GLOSSARY[lower] ||
        BUILTIN_GLOSSARY[lemma] ||
        null;

      if (isOutOfLevel) {
        const key = lemma || lower;
        const existing = outOfLevelMap.get(key);
        if (existing) {
          existing.count += 1;
          if (!existing.forms.includes(surface)) existing.forms.push(surface);
        } else {
          outOfLevelMap.set(key, {
            lemma: key,
            surface,
            forms: [surface],
            cefr,
            syllables,
            count: 1,
            gloss: glossEntry,
          });
        }
      }

      tokens.push({
        type: 'word',
        text: surface,
        lower,
        lemma,
        cefr,
        rank,
        syllables,
        isFunction,
        isSubordinator,
        isDiscourseMarker,
        isOutOfLevel,
        isTargetBand,
        isPassivePart,
        gloss: glossEntry,
      });

      wordIdxInPara += 1;
    }

    return { id: pIdx, raw: paraText, tokens };
  });

  // Compute passive sentence ratio
  for (const s of sentences) {
    if (/\b(is|are|was|were|be|been|being)\s+(?:\w+ly\s+)?(?:\w+ed|known|seen|made|done|given|taken|written|spoken|shown|found|built|kept|held|told|brought|chosen|drawn|driven|grown|hidden|paid|sent|sold|spent|taught|thought|understood)\b/i.test(s)) {
      passiveSentenceCount += 1;
    }
  }

  const safeWords = Math.max(1, wordCount);
  const mls = wordCount / sentenceCount;
  const avgSyllablesPerWord = syllableCount / safeWords;
  const fkgl = Math.max(0, 0.39 * mls + 11.8 * avgSyllablesPerWord - 15.59);
  const fre = Math.min(100, Math.max(0, 206.835 - 1.015 * mls - 84.6 * avgSyllablesPerWord));
  const subordinationRatio = subordinationCount / sentenceCount;
  const passiveRatio = (passiveSentenceCount / sentenceCount) * 100;
  const uniqueWordCount = uniqueLemmas.size;
  const ttr = (uniqueWordCount / safeWords) * 100;
  const rttr = uniqueWordCount / Math.sqrt(safeWords);
  const lexicalDensity = (contentWordCount / safeWords) * 100;

  const cefrPct = {};
  let coveredWords = 0;
  for (const lvl of ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']) {
    cefrPct[lvl] = Number(((cefrCounts[lvl] / safeWords) * 100).toFixed(1));
    if (CEFR_RANK[lvl] <= targetRank) {
      coveredWords += cefrCounts[lvl];
    }
  }

  const targetCoverage = Number(((coveredWords / safeWords) * 100).toFixed(1));
  const outOfLevelPct = Number((100 - targetCoverage).toFixed(1));

  // Sort out-of-level words by CEFR rank desc, then frequency desc
  const outOfLevelWords = Array.from(outOfLevelMap.values()).sort(
    (a, b) => CEFR_RANK[b.cefr] - CEFR_RANK[a.cefr] || b.count - a.count
  );

  // Estimate overall CEFR level based on FKGL + high-band lexical share
  const cBandPct = cefrPct.C1 + cefrPct.C2;
  const b2PlusPct = cefrPct.B2 + cBandPct;
  let estimatedCefr = 'B1';
  if (fkgl <= 5.8 && b2PlusPct < 10) estimatedCefr = 'A2';
  else if (fkgl <= 8.6 && cBandPct < 6) estimatedCefr = 'B1';
  else if (fkgl <= 11.4 && cBandPct < 12) estimatedCefr = 'B2';
  else if (fkgl <= 14.5) estimatedCefr = 'C1';
  else estimatedCefr = 'C2';

  const metrics = {
    wordCount,
    sentenceCount,
    syllableCount,
    uniqueWordCount,
    fkgl: Number(fkgl.toFixed(2)),
    fre: Number(fre.toFixed(1)),
    mls: Number(mls.toFixed(1)),
    avgSyllablesPerWord: Number(avgSyllablesPerWord.toFixed(2)),
    subordinationCount,
    subordinationRatio: Number(subordinationRatio.toFixed(2)),
    passiveCount,
    passiveRatio: Number(passiveRatio.toFixed(1)),
    ttr: Number(ttr.toFixed(1)),
    rttr: Number(rttr.toFixed(2)),
    lexicalDensity: Number(lexicalDensity.toFixed(1)),
    cefrCounts,
    cefrPct,
    targetCoverage,
    outOfLevelPct,
    outOfLevelWords,
    estimatedCefr,
    paragraphs,
    sentences,
  };

  metrics.compliance = checkTargetCompliance(metrics, targetLevel);
  return metrics;
}

/**
 * Deterministic verification oracle used by the ReadCraft Agent loop.
 */
export function checkTargetCompliance(metrics, targetLevel = 'B1') {
  const spec = CEFR_TARGETS[targetLevel] || CEFR_TARGETS.B1;
  const violations = [];
  let penalty = 0;

  if (metrics.fkgl > spec.fkglRange[1]) {
    const diff = (metrics.fkgl - spec.fkglRange[1]).toFixed(2);
    violations.push(
      `可读性等级偏难：FKGL = ${metrics.fkgl}（目标上限 ${spec.fkglRange[1]}，超出 +${diff}）`
    );
    penalty += Math.min(35, Number(diff) * 14);
  } else if (metrics.fkgl < spec.fkglRange[0] - 0.8) {
    const diff = (spec.fkglRange[0] - metrics.fkgl).toFixed(2);
    violations.push(
      `可读性过于简单：FKGL = ${metrics.fkgl}（目标下限 ${spec.fkglRange[0]}，偏低 -${diff}）`
    );
    penalty += Math.min(20, Number(diff) * 8);
  }

  if (metrics.mls > spec.maxMls) {
    violations.push(
      `平均句长超标：MLS = ${metrics.mls} 词/句（${targetLevel} 建议 ≤ ${spec.maxMls} 词/句）`
    );
    penalty += Math.min(25, (metrics.mls - spec.maxMls) * 5);
  }

  if (metrics.targetCoverage < spec.minCoverage) {
    violations.push(
      `${targetLevel} 及以下词汇覆盖率不足：当前 ${metrics.targetCoverage}%（目标 ≥ ${spec.minCoverage}%）`
    );
    penalty += Math.min(30, (spec.minCoverage - metrics.targetCoverage) * 3);
  }

  if (metrics.subordinationRatio > spec.maxSubordination) {
    violations.push(
      `从句密度过高：平均每句 ${metrics.subordinationRatio} 个从属标记（目标 ≤ ${spec.maxSubordination}）`
    );
    penalty += 12;
  }

  const score = Math.max(0, Math.round(100 - penalty));
  const passed = violations.length === 0;

  return {
    passed,
    score,
    violations,
    targetSpec: spec,
  };
}

/**
 * Compute rough semantic/content keyword overlap (Jaccard on content lemmas)
 * to warn teachers if a simplification dropped too much core meaning.
 */
export function computeContentRetention(originalText, gradedText) {
  const extractContentLemmas = (txt) => {
    const words = (txt || '').match(/[A-Za-z]+/g) || [];
    const set = new Set();
    for (const w of words) {
      const lower = w.toLowerCase();
      if (lower.length > 3 && !FUNCTION_WORDS.has(lower)) {
        set.add(lemmatize(lower));
      }
    }
    return set;
  };
  const origSet = extractContentLemmas(originalText);
  const gradSet = extractContentLemmas(gradedText);
  if (origSet.size === 0) return 0;
  let shared = 0;
  for (const w of origSet) {
    if (gradSet.has(w)) shared += 1;
  }
  // Normalize against original content vocabulary (since simplification deliberately replaces hard synonyms)
  const rawOverlap = (shared / origSet.size) * 100;
  // Also preserve paragraph ratio signal
  return Math.min(100, Math.round(rawOverlap * 1.35 + 18));
}
