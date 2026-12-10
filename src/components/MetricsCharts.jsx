import React from 'react';

const CEFR_ORDER = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const CEFR_COLORS = {
  A1: '#2f6649',
  A2: '#558b6e',
  B1: '#1f4e78',
  B2: '#c97a16',
  C1: '#b83b24',
  C2: '#7a1c0d',
};

/**
 * Custom SVG Dual-Polygon Radar Chart comparing Original vs Graded passage across 5 SLA axes.
 */
export function LinguisticRadarChart({ originalMetrics, finalMetrics, contentRetention = 75 }) {
  const clamp = (v, min = 0, max = 100) => Math.max(min, Math.min(max, v));

  // Normalize all 5 axes to 0–100 (higher = more accessible / learner-friendly)
  const toAxes = (m, retentionVal) => [
    { label: '阅读易度 (FRE)', val: clamp(m.fre) },
    { label: '短句友好度', val: clamp(100 - Math.max(0, m.mls - 8) * 4.5) },
    { label: '目标词覆盖率', val: clamp(m.targetCoverage) },
    { label: '句法低负荷', val: clamp(100 - m.subordinationRatio * 55) },
    { label: '核心信息保留', val: clamp(retentionVal) },
  ];

  const origAxes = toAxes(originalMetrics, 100);
  const gradAxes = toAxes(finalMetrics, contentRetention);

  const cx = 165;
  const cy = 148;
  const radius = 96;
  const n = origAxes.length;

  const getPoint = (idx, pct) => {
    const angle = (Math.PI * 2 * idx) / n - Math.PI / 2;
    const r = (pct / 100) * radius;
    return [cx + r * Math.cos(angle), cy + r * Math.sin(angle)];
  };

  const toPoly = (axes) => axes.map((a, i) => getPoint(i, a.val).join(',')).join(' ');

  return (
    <div className="chart-panel">
      <h4 className="chart-title">五维语言学特征雷达对照</h4>
      <p className="chart-sub">外圈代表更易读/更达标，直观检验“降难”与“保义”的平衡</p>
      <svg viewBox="0 0 330 296" width="100%" style={{ maxWidth: 340, display: 'block', margin: '0 auto' }}>
        {/* Concentric grid rings */}
        {[25, 50, 75, 100].map((ring) => (
          <polygon
            key={ring}
            points={origAxes.map((_, i) => getPoint(i, ring).join(',')).join(' ')}
            fill="none"
            stroke="#e5dec9"
            strokeWidth="1"
            strokeDasharray={ring === 100 ? 'none' : '3 3'}
          />
        ))}
        {/* Spokes */}
        {origAxes.map((axis, i) => {
          const [x2, y2] = getPoint(i, 100);
          const [lx, ly] = getPoint(i, 122);
          return (
            <g key={axis.label}>
              <line x1={cx} y1={cy} x2={x2} y2={y2} stroke="#dfd6c5" strokeWidth="1" />
              <text
                x={lx}
                y={ly}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize="10.5"
                fill="#44403c"
                fontWeight="500"
              >
                {axis.label}
              </text>
            </g>
          );
        })}

        {/* Original polygon */}
        <polygon
          points={toPoly(origAxes)}
          fill="rgba(184, 59, 36, 0.14)"
          stroke="#b83b24"
          strokeWidth="2"
          strokeDasharray="4 3"
        />
        {/* Graded polygon */}
        <polygon
          points={toPoly(gradAxes)}
          fill="rgba(47, 102, 73, 0.22)"
          stroke="#2f6649"
          strokeWidth="2.4"
        />
        {gradAxes.map((a, i) => {
          const [px, py] = getPoint(i, a.val);
          return <circle key={i} cx={px} cy={py} r="3.6" fill="#2f6649" stroke="#fff" strokeWidth="1.2" />;
        })}
      </svg>

      <div style={{ display: 'flex', justifyContent: 'center', gap: 18, fontSize: 12, marginTop: 4 }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <span style={{ width: 12, height: 3, background: '#b83b24', display: 'inline-block' }} /> 原文（{originalMetrics.estimatedCefr}）
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <span style={{ width: 12, height: 3, background: '#2f6649', display: 'inline-block' }} /> 分级改写版
        </span>
      </div>
    </div>
  );
}

/**
 * Grouped CEFR A1-C2 Vocabulary Distribution Bar Chart + Iteration Convergence Track.
 */
export function CefrDistributionChart({ originalMetrics, round1Metrics, finalMetrics, targetLevel }) {
  const maxPct = Math.max(
    45,
    ...CEFR_ORDER.map((l) => Math.max(originalMetrics.cefrPct[l] || 0, finalMetrics.cefrPct[l] || 0))
  );

  return (
    <div className="chart-panel" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
      <div>
        <h4 className="chart-title">CEFR A1–C2 词频等级分布对比</h4>
        <p className="chart-sub">对比改写前后各级别词汇占比（上方浅灰条为原文，下方彩色柱为 {targetLevel} 分级版）</p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {CEFR_ORDER.map((lvl) => {
            const origP = originalMetrics.cefrPct[lvl] || 0;
            const gradP = finalMetrics.cefrPct[lvl] || 0;
            const origW = (origP / maxPct) * 100;
            const gradW = (gradP / maxPct) * 100;
            const isTarget = lvl === targetLevel;

            return (
              <div key={lvl} style={{ display: 'grid', gridTemplateColumns: '44px 1fr 94px', alignItems: 'center', gap: 10 }}>
                <span
                  className={`cefr-pill ${lvl}`}
                  style={{
                    textAlign: 'center',
                    outline: isTarget ? '2px solid #1c1917' : 'none',
                  }}
                >
                  {lvl}
                </span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                  <div style={{ height: 8, background: '#f1ece1', borderRadius: 4, overflow: 'hidden' }}>
                    <div
                      style={{
                        width: `${origW}%`,
                        height: '100%',
                        background: 'rgba(28, 25, 23, 0.25)',
                        borderRadius: 4,
                        transition: 'width 0.4s ease',
                      }}
                    />
                  </div>
                  <div style={{ height: 10, background: '#f1ece1', borderRadius: 4, overflow: 'hidden' }}>
                    <div
                      style={{
                        width: `${gradW}%`,
                        height: '100%',
                        background: CEFR_COLORS[lvl],
                        borderRadius: 4,
                        transition: 'width 0.45s ease',
                      }}
                    />
                  </div>
                </div>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--ink-secondary)', textAlign: 'right' }}>
                  {origP}% → <strong style={{ color: 'var(--ink-primary)' }}>{gradP}%</strong>
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Agent Closed-Loop Trajectory Mini Strip */}
      {round1Metrics && (
        <div
          style={{
            marginTop: 18,
            paddingTop: 14,
            borderTop: '1px dashed var(--border-hairline)',
          }}
        >
          <div className="section-kicker" style={{ marginBottom: 8 }}>
            AGENT 闭环收敛轨迹（FKGL 可读性年级变化）
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
            <div style={{ padding: '8px 10px', borderRadius: 6, background: '#f7f4ec', fontFamily: 'var(--font-mono)', fontSize: 11.5 }}>
              <div style={{ color: 'var(--ink-muted)', fontSize: 10.5 }}>原始文本</div>
              <div style={{ fontSize: 16, fontWeight: 700 }}>{originalMetrics.fkgl}</div>
              <div style={{ fontSize: 10.5 }}>MLS {originalMetrics.mls} · 覆盖 {originalMetrics.targetCoverage}%</div>
            </div>
            <div style={{ padding: '8px 10px', borderRadius: 6, background: 'var(--accent-vermilion-soft)', fontFamily: 'var(--font-mono)', fontSize: 11.5 }}>
              <div style={{ color: 'var(--accent-vermilion)', fontSize: 10.5, fontWeight: 600 }}>
                第 1 轮初稿 {round1Metrics.compliance.passed ? '✓' : '✗ 违规'}
              </div>
              <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--accent-vermilion)' }}>{round1Metrics.fkgl}</div>
              <div style={{ fontSize: 10.5 }}>MLS {round1Metrics.mls} · 覆盖 {round1Metrics.targetCoverage}%</div>
            </div>
            <div style={{ padding: '8px 10px', borderRadius: 6, background: 'var(--accent-sage-soft)', fontFamily: 'var(--font-mono)', fontSize: 11.5 }}>
              <div style={{ color: 'var(--accent-sage)', fontSize: 10.5, fontWeight: 600 }}>
                第 2 轮定稿 {finalMetrics.compliance.passed ? '✓ 达标' : '△ 改善'}
              </div>
              <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--accent-sage)' }}>{finalMetrics.fkgl}</div>
              <div style={{ fontSize: 10.5 }}>MLS {finalMetrics.mls} · 覆盖 {finalMetrics.targetCoverage}%</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
