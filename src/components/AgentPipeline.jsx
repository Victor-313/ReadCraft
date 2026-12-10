import React, { useState } from 'react';
import { CheckCircle2, AlertTriangle, Loader2, Terminal, ChevronDown, ChevronUp } from 'lucide-react';

const STEP_META = [
  { code: 'STEP 01', title: '原文量化诊断', tool: 'analyze_text()' },
  { code: 'STEP 02', title: '初次分级改写', tool: 'llm_rewrite_draft()' },
  { code: 'STEP 03', title: '确定性指标校验', tool: 'verify_compliance()' },
  { code: 'STEP 04', title: '定向偏差修正', tool: 'refine_and_reverify()' },
  { code: 'STEP 05', title: '分层教研包生成', tool: 'build_teaching_kit()' },
];

export function AgentPipeline({ trace = [], isRunning = false, durationMs = null }) {
  const [showTrace, setShowTrace] = useState(false);

  // Derive latest state per stepIndex
  const stepMap = {};
  for (const item of trace) {
    stepMap[item.stepIndex] = item;
  }

  return (
    <section className="editorial-card pipeline-card" aria-label="Agent 闭环执行轨迹">
      <div className="pipeline-header">
        <div>
          <div className="section-kicker">AGENT CLOSED-LOOP PIPELINE · 改写—校验—修正闭环</div>
          <div style={{ fontSize: 13, color: 'var(--ink-secondary)', marginTop: 2 }}>
            拒绝“盲改”：每轮改写均经由确定性英语语言学引擎复检，不达标则自动回传超纲词与违规项进行二次精修
            {durationMs ? `（本次闭环耗时 ${(durationMs / 1000).toFixed(2)}s）` : ''}
          </div>
        </div>

        <button
          type="button"
          className="btn-outline"
          onClick={() => setShowTrace((v) => !v)}
          disabled={trace.length === 0}
        >
          <Terminal size={14} />
          {showTrace ? '收起工具调用日志' : `查看工具调用日志 (${trace.length})`}
          {showTrace ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </button>
      </div>

      <div className="pipeline-steps">
        {STEP_META.map((meta, idx) => {
          const item = stepMap[idx];
          const status = item?.status || 'idle';
          return (
            <div key={meta.code} className={`pipe-step ${status}`}>
              <div className="pipe-step-num">
                <span>{meta.code}</span>
                {status === 'running' && <Loader2 size={13} className="spin" />}
                {(status === 'passed' || status === 'done') && <CheckCircle2 size={14} color="#2f6649" />}
                {status === 'warning' && <AlertTriangle size={14} color="#b83b24" />}
              </div>
              <div className="pipe-step-title">{meta.title}</div>
              <div className="pipe-step-desc">
                {item ? item.summary : <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11 }}>{meta.tool}</span>}
              </div>
            </div>
          );
        })}
      </div>

      {showTrace && trace.length > 0 && (
        <div className="trace-drawer">
          {trace.map((entry, idx) => (
            <div key={idx} className="trace-item">
              <div className="trace-meta">
                <span style={{ color: '#a8a29e' }}>[{entry.timestamp}]</span>
                <span className={`trace-tag ${entry.status}`}>
                  STEP 0{entry.stepIndex + 1} · {entry.status.toUpperCase()}
                </span>
                <span>{entry.summary}</span>
              </div>
              {entry.payload && (
                <pre className="trace-json">{JSON.stringify(entry.payload, null, 2)}</pre>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
