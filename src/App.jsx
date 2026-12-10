import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  BarChart3,
  BookMarked,
  BookOpen,
  Download,
  FileCode2,
  FileText,
  GraduationCap,
  Play,
  Printer,
  ScanSearch,
  Settings2,
  Sparkles,
} from 'lucide-react';
import { DEMO_CASES } from './data/demoCases.js';
import { CEFR_TARGETS, analyzeText, computeContentRetention } from './engine/readability.js';
import { runReadCraftAgent } from './engine/agentRunner.js';
import { AgentPipeline } from './components/AgentPipeline.jsx';
import { InteractiveReader } from './components/InteractiveReader.jsx';
import { CefrDistributionChart, LinguisticRadarChart } from './components/MetricsCharts.jsx';
import { TeachingKit } from './components/TeachingKit.jsx';
import { ApiSettingsModal, VocabDrawerModal } from './components/Modals.jsx';
import { buildMarkdownLesson, buildPrintableHtml, downloadFile } from './utils/exportKit.js';

const STORAGE_API_KEY = 'readcraft_api_config_v1';
const STORAGE_VOCAB_KEY = 'readcraft_vocab_notebook_v1';

function buildInitialDemoResult(demoCase, targetLevel) {
  const preset = demoCase.levels[targetLevel];
  const originalMetrics = analyzeText(demoCase.originalText, targetLevel);
  const round1Metrics = analyzeText(preset.round1Draft, targetLevel, preset.glossary);
  const finalMetrics = analyzeText(preset.round2Final, targetLevel, preset.glossary);
  const retention = computeContentRetention(demoCase.originalText, preset.round2Final);

  const trace = [
    {
      stepIndex: 0,
      status: 'done',
      timestamp: '预设演示',
      summary: `原文诊断完成：估计等级 ${originalMetrics.estimatedCefr}，FKGL = ${originalMetrics.fkgl}，均句长 ${originalMetrics.mls} 词，超纲词占比 ${originalMetrics.outOfLevelPct}%。`,
      payload: {
        tool: 'analyze_text',
        fkgl: originalMetrics.fkgl,
        mls: originalMetrics.mls,
        targetCoverage: `${originalMetrics.targetCoverage}%`,
      },
    },
    {
      stepIndex: 1,
      status: 'done',
      timestamp: '预设演示',
      summary: `已生成第 1 轮 ${targetLevel} 分级初稿（模拟单次 Prompt 直出）。`,
      payload: { tool: 'llm_rewrite_draft', targetLevel, wordCount: round1Metrics.wordCount },
    },
    {
      stepIndex: 2,
      status: 'warning',
      timestamp: '预设演示',
      summary: `第 1 轮校验未通过（合规分 ${round1Metrics.compliance.score}/100）：检出 ${round1Metrics.compliance.violations.length} 项偏差！自动触发回炉修正。`,
      payload: {
        tool: 'verify_target_compliance',
        round: 1,
        passed: false,
        violations: round1Metrics.compliance.violations,
      },
    },
    {
      stepIndex: 3,
      status: 'passed',
      timestamp: '预设演示',
      summary: `第 2 轮复检通过（合规分 ${finalMetrics.compliance.score}/100）：FKGL ${round1Metrics.fkgl} → ${finalMetrics.fkgl}，均句长 ${round1Metrics.mls} → ${finalMetrics.mls} 词，覆盖率 ${finalMetrics.targetCoverage}%。`,
      payload: {
        tool: 'verify_target_compliance',
        round: 2,
        passed: true,
        fkgl: finalMetrics.fkgl,
        mls: finalMetrics.mls,
        targetCoverage: `${finalMetrics.targetCoverage}%`,
      },
    },
    {
      stepIndex: 4,
      status: 'done',
      timestamp: '预设演示',
      summary: `教研包已就绪：${preset.questions.length} 道理解题、${Object.keys(preset.glossary).length} 张语境词卡、${preset.microExercises.length} 道结构微练习。`,
      payload: { tool: 'assemble_teaching_kit', ready: true },
    },
  ];

  return {
    mode: 'offline-demo',
    modelName: 'Offline Verified Demo Engine',
    targetLevel,
    originalText: demoCase.originalText,
    round1Text: preset.round1Draft,
    finalText: preset.round2Final,
    originalMetrics,
    round1Metrics,
    finalMetrics,
    contentRetention: retention,
    glossary: preset.glossary,
    questions: preset.questions,
    microExercises: preset.microExercises,
    trace,
    durationMs: 1860,
  };
}

export default function App() {
  const [selectedCaseId, setSelectedCaseId] = useState(DEMO_CASES[0].id);
  const [sourceText, setSourceText] = useState(DEMO_CASES[0].originalText);
  const [targetLevel, setTargetLevel] = useState('B1');
  const [activeTab, setActiveTab] = useState('reader');

  const [apiConfig, setApiConfig] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_API_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return {
      enabled: false,
      baseUrl: 'https://api.deepseek.com/v1',
      model: 'deepseek-chat',
      apiKey: '',
    };
  });

  const [vocabMap, setVocabMap] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_VOCAB_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return {};
  });

  const [showApiModal, setShowApiModal] = useState(false);
  const [showVocabModal, setShowVocabModal] = useState(false);

  const [isRunning, setIsRunning] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [diagnosisOnly, setDiagnosisOnly] = useState(false);
  const [result, setResult] = useState(() => buildInitialDemoResult(DEMO_CASES[0], 'B1'));
  const [liveTrace, setLiveTrace] = useState(() => buildInitialDemoResult(DEMO_CASES[0], 'B1').trace);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_API_KEY, JSON.stringify(apiConfig));
    } catch {
      // ignore
    }
  }, [apiConfig]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_VOCAB_KEY, JSON.stringify(vocabMap));
    } catch {
      // ignore
    }
  }, [vocabMap]);

  // Real-time deterministic preview of whatever text is in the editor
  const liveSourceMetrics = useMemo(
    () => analyzeText(sourceText, targetLevel),
    [sourceText, targetLevel]
  );

  const currentSpec = CEFR_TARGETS[targetLevel];
  const activeCaseMeta = DEMO_CASES.find((c) => c.id === selectedCaseId);

  const handleSelectDemo = (demo) => {
    setSelectedCaseId(demo.id);
    setSourceText(demo.originalText);
    setErrorMsg('');
  };

  const handleRunAgent = async () => {
    if (!sourceText.trim()) {
      setErrorMsg('请先选择一篇示范原文，或粘贴一段英文文本。');
      return;
    }
    setErrorMsg('');
    setDiagnosisOnly(false);
    setIsRunning(true);
    setLiveTrace([]);

    try {
      const res = await runReadCraftAgent({
        sourceText,
        targetLevel,
        demoCaseId: selectedCaseId,
        apiConfig,
        onStepUpdate: ({ trace }) => setLiveTrace(trace),
      });
      setResult(res);
      setLiveTrace(res.trace);
      setActiveTab('reader');
    } catch (err) {
      setErrorMsg(err.message || '运行失败，请检查配置后重试。');
    } finally {
      setIsRunning(false);
    }
  };

  const handleDiagnoseOnly = () => {
    if (!sourceText.trim()) {
      setErrorMsg('请输入待诊断的英文文本。');
      return;
    }
    setErrorMsg('');
    const diag = analyzeText(sourceText, targetLevel);
    const diagTrace = [
      {
        stepIndex: 0,
        status: 'done',
        timestamp: new Date().toLocaleTimeString('zh-CN', { hour12: false }),
        summary: `纯语言学诊断完成：估计等级 ${diag.estimatedCefr}，FKGL = ${diag.fkgl}，均句长 ${diag.mls} 词，${targetLevel} 及以下词汇覆盖率 ${diag.targetCoverage}%（检出 ${diag.outOfLevelWords.length} 个超纲词元）。`,
        payload: {
          tool: 'analyze_text',
          mode: 'deterministic-diagnosis',
          fkgl: diag.fkgl,
          fre: diag.fre,
          mls: diag.mls,
          rttr: diag.rttr,
          lexicalDensity: `${diag.lexicalDensity}%`,
          compliance: diag.compliance,
        },
      },
    ];
    setDiagnosisOnly(true);
    setLiveTrace(diagTrace);
    setResult({
      mode: 'diagnosis-only',
      modelName: 'Deterministic NLP Engine',
      targetLevel,
      originalText: sourceText,
      round1Text: null,
      finalText: sourceText,
      originalMetrics: diag,
      round1Metrics: null,
      finalMetrics: diag,
      contentRetention: 100,
      glossary: {},
      questions: [],
      microExercises: [],
      trace: diagTrace,
      durationMs: 12,
    });
    setActiveTab('reader');
  };

  const handleAddVocab = (entry) => {
    const key = entry.lemma.toLowerCase();
    setVocabMap((prev) => ({
      ...prev,
      [key]: prev[key]
        ? prev[key]
        : {
            ...entry,
            lemma: key,
            reviewCount: 0,
            addedAt: Date.now(),
            addedDate: new Date().toISOString().slice(0, 10),
          },
    }));
  };

  const handleReviewVocab = (lemma) => {
    setVocabMap((prev) => {
      if (!prev[lemma]) return prev;
      return {
        ...prev,
        [lemma]: { ...prev[lemma], reviewCount: (prev[lemma].reviewCount || 0) + 1 },
      };
    });
  };

  const handleRemoveVocab = (lemma) => {
    setVocabMap((prev) => {
      const next = { ...prev };
      delete next[lemma];
      return next;
    });
  };

  const vocabCount = Object.keys(vocabMap).length;
  const isLiveMode = Boolean(
    apiConfig.enabled &&
      apiConfig.baseUrl &&
      (apiConfig.apiKey?.trim() || apiConfig.baseUrl.includes('localhost'))
  );

  return (
    <div>
      {/* ==================== Editorial Masthead ==================== */}
      <header className="masthead">
        <div className="masthead-inner">
          <div className="brand-group">
            <div className="brand-mark">
              <span className="brand-stamp" aria-hidden="true">R</span>
              <h1 className="brand-title">ReadCraft</h1>
            </div>
            <span className="brand-cn">分级阅读工坊</span>
            <span className="brand-subtitle">CEFR Metrics × Closed-Loop Agent</span>
          </div>

          <div className="masthead-actions">
            <button
              type="button"
              className={`mode-pill ${isLiveMode ? 'live' : ''}`}
              onClick={() => setShowApiModal(true)}
            >
              <span className="status-dot" />
              {isLiveMode ? `实时 API · ${apiConfig.model}` : '离线演示模式（免 Key）'}
            </button>

            <button type="button" className="btn-outline" onClick={() => setShowVocabModal(true)}>
              <BookMarked size={15} />
              生词本
              {vocabCount > 0 && <span className="vocab-count-badge">{vocabCount}</span>}
            </button>

            <button type="button" className="btn-outline" onClick={() => setShowApiModal(true)}>
              <Settings2 size={15} />
              API 配置
            </button>
          </div>
        </div>
      </header>

      {/* ==================== Main Studio Container ==================== */}
      <main className="main-container">
        {/* Studio Input & Control Desk */}
        <section className="editorial-card studio-grid" aria-label="语料输入与分级目标控制台">
          {/* Left: Source Passage Input */}
          <div className="studio-left">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
              <div className="section-kicker">
                <BookOpen size={13} /> 01 · 原文语料输入（支持预设案例或任意英文文本）
              </div>
              {activeCaseMeta && sourceText.trim() === activeCaseMeta.originalText.trim() && (
                <span style={{ fontSize: 12, color: 'var(--ink-muted)' }}>{activeCaseMeta.genre}</span>
              )}
            </div>

            <div className="preset-strip">
              {DEMO_CASES.map((demo) => (
                <button
                  key={demo.id}
                  type="button"
                  className={`preset-chip ${selectedCaseId === demo.id && sourceText.trim() === demo.originalText.trim() ? 'active' : ''}`}
                  onClick={() => handleSelectDemo(demo)}
                >
                  {demo.title}
                </button>
              ))}
            </div>

            <textarea
              className="source-textarea"
              value={sourceText}
              onChange={(e) => {
                setSourceText(e.target.value);
                if (activeCaseMeta && e.target.value.trim() !== activeCaseMeta.originalText.trim()) {
                  setSelectedCaseId(null);
                }
              }}
              placeholder="在此粘贴任意英文新闻、学术摘要或教材段落…"
              aria-label="英文原文输入框"
            />

            <div className="live-strip">
              <span>
                实时预检 · 词数 <strong>{liveSourceMetrics.wordCount}</strong>
              </span>
              <span>
                估计等级 <strong>CEFR {liveSourceMetrics.estimatedCefr}</strong>
              </span>
              <span>
                FKGL <strong>{liveSourceMetrics.fkgl}</strong>
              </span>
              <span>
                均句长 <strong>{liveSourceMetrics.mls}</strong> 词
              </span>
              <span>
                高于 {targetLevel} 超纲词 <strong>{liveSourceMetrics.outOfLevelWords.length}</strong> 个（{liveSourceMetrics.outOfLevelPct}%）
              </span>
            </div>
          </div>

          {/* Right: CEFR Target & Action Controls */}
          <div className="studio-right">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="section-kicker">
                <Sparkles size={13} /> 02 · 目标 CEFR 等级与量化校验门槛
              </div>

              <div className="cefr-grid">
                {Object.values(CEFR_TARGETS).map((lvl) => (
                  <button
                    key={lvl.code}
                    type="button"
                    className={`cefr-option ${targetLevel === lvl.code ? 'active' : ''}`}
                    onClick={() => setTargetLevel(lvl.code)}
                  >
                    <div className="cefr-option-top">
                      <span className="cefr-code">{lvl.label}</span>
                    </div>
                    <span className="cefr-exam">{lvl.examEquiv}</span>
                    <span className="cefr-target-line">
                      FKGL {lvl.fkglRange[0]}–{lvl.fkglRange[1]} · 覆盖 ≥{lvl.minCoverage}%
                    </span>
                  </button>
                ))}
              </div>

              <div className="target-spec-box">
                <strong>{currentSpec.code} 级校验标准：</strong>
                {currentSpec.description}。平均句长 ≤ <strong>{currentSpec.maxMls}</strong> 词，从句密度 ≤{' '}
                <strong>{currentSpec.maxSubordination}</strong>/句。
              </div>
            </div>

            <div className="action-row">
              <button
                type="button"
                className="btn-primary"
                onClick={handleRunAgent}
                disabled={isRunning}
              >
                <Play size={15} />
                {isRunning ? 'Agent 闭环校验运行中…' : `启动 ${targetLevel} 分级改写闭环`}
              </button>

              <button
                type="button"
                className="btn-secondary"
                onClick={handleDiagnoseOnly}
                disabled={isRunning}
                title="免 API Key，对任意粘贴的英文文本立即执行确定性可读性与 CEFR 超纲词诊断"
              >
                <ScanSearch size={15} />
                仅做文本难度诊断
              </button>
            </div>
          </div>
        </section>

        {/* Error / Guidance Banner */}
        {errorMsg && (
          <div className="error-banner" role="alert">
            <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
            <div style={{ flex: 1 }}>{errorMsg}</div>
            <button
              type="button"
              className="btn-outline"
              style={{ padding: '4px 10px', fontSize: 12 }}
              onClick={() => setShowApiModal(true)}
            >
              去配置 API
            </button>
          </div>
        )}

        {/* Closed-Loop Agent Stepper & Tool-Call Inspector */}
        <AgentPipeline trace={liveTrace} isRunning={isRunning} durationMs={result?.durationMs} />

        {/* ==================== 4-Tab Interactive Workbench ==================== */}
        {result && (
          <section className="editorial-card" aria-label="分级阅读分析与教学工作台">
            <div className="workbench-tabs">
              <div className="tab-list" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'reader'}
                  className={`tab-btn ${activeTab === 'reader' ? 'active' : ''}`}
                  onClick={() => setActiveTab('reader')}
                >
                  <BookOpen size={15} /> 双栏对照与输入强化
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'metrics'}
                  className={`tab-btn ${activeTab === 'metrics' ? 'active' : ''}`}
                  onClick={() => setActiveTab('metrics')}
                >
                  <BarChart3 size={15} /> 语言学量化对比 (CAF)
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'kit'}
                  className={`tab-btn ${activeTab === 'kit' ? 'active' : ''}`}
                  onClick={() => setActiveTab('kit')}
                >
                  <GraduationCap size={15} /> 配套教学与测验
                  {result.questions?.length > 0 && (
                    <span className="pane-stat-badge" style={{ padding: '1px 6px', fontSize: 10.5 }}>
                      {result.questions.length}题
                    </span>
                  )}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'export'}
                  className={`tab-btn ${activeTab === 'export' ? 'active' : ''}`}
                  onClick={() => setActiveTab('export')}
                >
                  <FileText size={15} /> 导出讲义与学术声明
                </button>
              </div>

              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11.5, color: 'var(--ink-muted)', padding: '8px 0' }}>
                合规分：
                <strong style={{ color: result.finalMetrics.compliance.passed ? 'var(--accent-sage)' : 'var(--accent-vermilion)' }}>
                  {result.finalMetrics.compliance.score}/100
                </strong>
                {' · '}
                信息保留度：<strong>{result.contentRetention}%</strong>
              </div>
            </div>

            <div className="workbench-body">
              {/* TAB 1: Interactive Dual Reader */}
              {activeTab === 'reader' && (
                <InteractiveReader
                  originalMetrics={result.originalMetrics}
                  finalMetrics={result.finalMetrics}
                  targetLevel={result.targetLevel}
                  diagnosisOnly={diagnosisOnly}
                  vocabMap={vocabMap}
                  onAddVocab={handleAddVocab}
                />
              )}

              {/* TAB 2: CAF Quantitative Metrics & SVG Charts */}
              {activeTab === 'metrics' && (
                <div>
                  <div className="kpi-grid">
                    <div className="kpi-card">
                      <span className="kpi-label">Flesch-Kincaid 可读性年级 (FKGL)</span>
                      <div className="kpi-values">
                        <span className="kpi-main">{result.finalMetrics.fkgl}</span>
                        {!diagnosisOnly && <span className="kpi-from">{result.originalMetrics.fkgl}</span>}
                      </div>
                      <span className="kpi-delta good">
                        {diagnosisOnly
                          ? `估计等级 CEFR ${result.originalMetrics.estimatedCefr}`
                          : `降低 ${(result.originalMetrics.fkgl - result.finalMetrics.fkgl).toFixed(2)} 个年级`}
                      </span>
                    </div>

                    <div className="kpi-card">
                      <span className="kpi-label">平均句长 (MLS · 句法流畅度)</span>
                      <div className="kpi-values">
                        <span className="kpi-main">{result.finalMetrics.mls}</span>
                        {!diagnosisOnly && <span className="kpi-from">{result.originalMetrics.mls}</span>}
                      </div>
                      <span className="kpi-delta good">
                        {diagnosisOnly
                          ? `从句密度 ${result.originalMetrics.subordinationRatio}/句`
                          : `每句精简 ${(result.originalMetrics.mls - result.finalMetrics.mls).toFixed(1)} 词`}
                      </span>
                    </div>

                    <div className="kpi-card">
                      <span className="kpi-label">{result.targetLevel} 及以下词汇覆盖率</span>
                      <div className="kpi-values">
                        <span className="kpi-main">{result.finalMetrics.targetCoverage}%</span>
                        {!diagnosisOnly && <span className="kpi-from">{result.originalMetrics.targetCoverage}%</span>}
                      </div>
                      <span className="kpi-delta good">
                        {diagnosisOnly
                          ? `超纲词占比 ${result.originalMetrics.outOfLevelPct}%`
                          : `提升 +${(result.finalMetrics.targetCoverage - result.originalMetrics.targetCoverage).toFixed(1)}%`}
                      </span>
                    </div>

                    <div className="kpi-card">
                      <span className="kpi-label">词汇多样性 (Root TTR / 实词密度)</span>
                      <div className="kpi-values">
                        <span className="kpi-main">{result.finalMetrics.rttr}</span>
                        <span style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>
                          / {result.finalMetrics.lexicalDensity}%
                        </span>
                      </div>
                      <span className="kpi-delta neutral">
                        独立词元 {result.finalMetrics.uniqueWordCount} · 被动句 {result.finalMetrics.passiveRatio}%
                      </span>
                    </div>
                  </div>

                  <div className="charts-grid">
                    <LinguisticRadarChart
                      originalMetrics={result.originalMetrics}
                      finalMetrics={result.finalMetrics}
                      contentRetention={result.contentRetention}
                    />
                    <CefrDistributionChart
                      originalMetrics={result.originalMetrics}
                      round1Metrics={result.round1Metrics}
                      finalMetrics={result.finalMetrics}
                      targetLevel={result.targetLevel}
                    />
                  </div>

                  {/* Out-of-Level Lexical Audit */}
                  <div className="chart-panel" style={{ marginBottom: 18 }}>
                    <h4 className="chart-title">超纲词迁移审计（高于 CEFR {result.targetLevel} 的词汇变化）</h4>
                    <p className="chart-sub">
                      原文检出 {result.originalMetrics.outOfLevelWords.length} 个超纲词元 → 分级版剩余{' '}
                      {result.finalMetrics.outOfLevelWords.length} 个超纲词元
                    </p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
                      {result.originalMetrics.outOfLevelWords.slice(0, 18).map((w) => {
                        const stillPresent = result.finalMetrics.outOfLevelWords.some((fw) => fw.lemma === w.lemma);
                        return (
                          <span
                            key={w.lemma}
                            style={{
                              fontFamily: 'var(--font-mono)',
                              fontSize: 12,
                              padding: '3px 9px',
                              borderRadius: 4,
                              border: '1px solid var(--border-strong)',
                              background: stillPresent ? 'var(--accent-ochre-soft)' : 'var(--accent-sage-soft)',
                              color: stillPresent ? '#7c4104' : '#1e4631',
                              textDecoration: stillPresent ? 'none' : 'line-through',
                            }}
                            title={stillPresent ? '分级版中保留（建议作为 i+1 支架词讲解）' : '已在分级版中被降级替换为更低级别词汇'}
                          >
                            {w.surface} ({w.cefr}) {stillPresent ? '· 保留支架' : '✓ 已降级'}
                          </span>
                        );
                      })}
                    </div>
                  </div>

                  {/* Pedagogical & Measurement Validity Reflection Callout */}
                  <div className="validity-callout">
                    <strong>方法论批判提示（数字 ≠ 理解效度）：</strong>
                    Flesch-Kincaid 等公式仅衡量表层音节数与句长，CEFR 词表覆盖率亦无法捕捉“熟词僻义”、隐喻推理或文化背景负荷（如 <em>urban heat island</em> 虽由三个 A1/A2 词组成，但仍构成概念难度）。因此 ReadCraft 采用“自动量化校验 + 教师专业审校”的协同范式，而非全自动黑箱出题。
                  </div>
                </div>
              )}

              {/* TAB 3: Interactive Teaching Kit */}
              {activeTab === 'kit' && (
                <TeachingKit
                  questions={result.questions}
                  glossary={result.glossary}
                  microExercises={result.microExercises}
                  targetLevel={result.targetLevel}
                  vocabMap={vocabMap}
                  onAddVocab={handleAddVocab}
                />
              )}

              {/* TAB 4: Export & Academic Transparency Statement */}
              {activeTab === 'export' && (
                <div>
                  <div className="export-grid">
                    <div className="export-card">
                      <div>
                        <div className="section-kicker" style={{ marginBottom: 6 }}>PRINTABLE WORKSHEET</div>
                        <h4 style={{ margin: '0 0 6px', fontFamily: 'Noto Serif SC, serif' }}>可打印课堂讲义 (HTML / PDF)</h4>
                        <p style={{ margin: 0, fontSize: 13, color: 'var(--ink-secondary)' }}>
                          采用学术印刷排版，含正文、i+1 词汇栏与阅读理解试题，浏览器打开按 Cmd/Ctrl+P 即可打印或存 PDF。
                        </p>
                      </div>
                      <button
                        type="button"
                        className="btn-primary"
                        onClick={() =>
                          downloadFile(
                            `ReadCraft-${result.targetLevel}-Handout.html`,
                            buildPrintableHtml(result, activeCaseMeta?.englishTitle || 'Graded Reading Passage'),
                            'text/html;charset=utf-8'
                          )
                        }
                      >
                        <Printer size={15} /> 导出可打印讲义
                      </button>
                    </div>

                    <div className="export-card">
                      <div>
                        <div className="section-kicker" style={{ marginBottom: 6 }}>LESSON PLAN</div>
                        <h4 style={{ margin: '0 0 6px', fontFamily: 'Noto Serif SC, serif' }}>Markdown 完整教案与解析</h4>
                        <p style={{ margin: 0, fontSize: 13, color: 'var(--ink-secondary)' }}>
                          包含量化指标对照表、分层正文、词表、答案解析以及规范的 AI 使用声明，可直接贴入备课笔记或论文附录。
                        </p>
                      </div>
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={() =>
                          downloadFile(
                            `ReadCraft-${result.targetLevel}-Lesson.md`,
                            buildMarkdownLesson(result, activeCaseMeta?.title || '分级阅读教案'),
                            'text/markdown;charset=utf-8'
                          )
                        }
                      >
                        <Download size={15} /> 导出 Markdown 教案
                      </button>
                    </div>

                    <div className="export-card">
                      <div>
                        <div className="section-kicker" style={{ marginBottom: 6 }}>RESEARCH DATA</div>
                        <h4 style={{ margin: '0 0 6px', fontFamily: 'Noto Serif SC, serif' }}>语言学实验数据与日志 (JSON)</h4>
                        <p style={{ margin: 0, fontSize: 13, color: 'var(--ink-secondary)' }}>
                          导出原文/第1轮/第2轮全量 CAF 指标、CEFR 词频分布及 Agent 工具调用完整日志，便于 pandas / R 统计分析。
                        </p>
                      </div>
                      <button
                        type="button"
                        className="btn-outline"
                        style={{ justifyContent: 'center', padding: '10px 14px' }}
                        onClick={() =>
                          downloadFile(
                            `ReadCraft-${result.targetLevel}-Metrics.json`,
                            JSON.stringify(
                              {
                                generatedAt: new Date().toISOString(),
                                mode: result.mode,
                                model: result.modelName,
                                targetLevel: result.targetLevel,
                                contentRetention: result.contentRetention,
                                original: {
                                  fkgl: result.originalMetrics.fkgl,
                                  fre: result.originalMetrics.fre,
                                  mls: result.originalMetrics.mls,
                                  subordinationRatio: result.originalMetrics.subordinationRatio,
                                  rttr: result.originalMetrics.rttr,
                                  cefrPct: result.originalMetrics.cefrPct,
                                  targetCoverage: result.originalMetrics.targetCoverage,
                                },
                                round1: result.round1Metrics
                                  ? {
                                      fkgl: result.round1Metrics.fkgl,
                                      mls: result.round1Metrics.mls,
                                      targetCoverage: result.round1Metrics.targetCoverage,
                                      compliance: result.round1Metrics.compliance,
                                    }
                                  : null,
                                final: {
                                  fkgl: result.finalMetrics.fkgl,
                                  fre: result.finalMetrics.fre,
                                  mls: result.finalMetrics.mls,
                                  subordinationRatio: result.finalMetrics.subordinationRatio,
                                  rttr: result.finalMetrics.rttr,
                                  cefrPct: result.finalMetrics.cefrPct,
                                  targetCoverage: result.finalMetrics.targetCoverage,
                                  compliance: result.finalMetrics.compliance,
                                },
                                agentTrace: result.trace,
                              },
                              null,
                              2
                            ),
                            'application/json;charset=utf-8'
                          )
                        }
                      >
                        <FileCode2 size={15} /> 导出 JSON 实验数据
                      </button>
                    </div>
                  </div>

                  {/* Standardized Academic AI Usage Statement */}
                  <div className="statement-box">
                    <div className="section-kicker" style={{ marginBottom: 8 }}>
                      ACADEMIC TRANSPARENCY · AI 辅助使用声明（符合课程学术诚信规范）
                    </div>
                    <p style={{ margin: '0 0 8px' }}>
                      <strong>1. 工具与模型：</strong>ReadCraft 分级阅读工坊（{result.mode === 'live-api' ? `实时模型 ${result.modelName}` : '离线确定性验证演示模式'}），内置基于 Flesch-Kincaid、CAF 句法复杂度与 CEFR A1–C2 词表的本地计算引擎。
                    </p>
                    <p style={{ margin: '0 0 8px' }}>
                      <strong>2. 机器校验记录：</strong>原文 FKGL = <code>{result.originalMetrics.fkgl}</code>（均句长 <code>{result.originalMetrics.mls}</code>），
                      {result.round1Metrics ? (
                        <>
                          第 1 轮初稿 FKGL = <code>{result.round1Metrics.fkgl}</code>（合规分 <code>{result.round1Metrics.compliance.score}/100</code>），经定向修正后第 2 轮定稿 FKGL = <code>{result.finalMetrics.fkgl}</code>，CEFR {result.targetLevel} 词汇覆盖率达 <code>{result.finalMetrics.targetCoverage}%</code>。
                        </>
                      ) : (
                        <>已完成确定性文本复杂度诊断。</>
                      )}
                    </p>
                    <p style={{ margin: 0 }}>
                      <strong>3. 人工核验责任：</strong>自动可读性指标与词表统计仅提供量化参考，教师在正式授课或研究引用前，须核验改写后的语义保真度、文化语境得体性及测验题选项信效度。
                    </p>
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        <footer className="footer-bar">
          ReadCraft 分级阅读工坊 · 大语言模型与语言专业应用课程个人项目 · 基于 CEFR 分级词表、CAF 句法复杂度度量与多步校验 Agent 闭环
        </footer>
      </main>

      {/* Modals */}
      {showApiModal && (
        <ApiSettingsModal
          config={apiConfig}
          onSave={setApiConfig}
          onClose={() => setShowApiModal(false)}
        />
      )}

      {showVocabModal && (
        <VocabDrawerModal
          vocabMap={vocabMap}
          onReview={handleReviewVocab}
          onRemove={handleRemoveVocab}
          onClose={() => setShowVocabModal(false)}
        />
      )}
    </div>
  );
}
