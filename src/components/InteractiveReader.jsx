import React, { useState } from 'react';
import { BookmarkPlus, Check, Columns2, Square, Sparkles, X } from 'lucide-react';

const ENHANCE_MODES = [
  { id: 'outOfLevel', label: '超纲词高亮 (CEFR)' },
  { id: 'targetBand', label: '目标级 i+1 词汇' },
  { id: 'discourse', label: '逻辑连接词' },
  { id: 'syntax', label: '从句与被动语态' },
  { id: 'clean', label: '纯净阅读' },
];

function getTokenHighlightClass(tok, mode) {
  if (tok.type !== 'word' || mode === 'clean') return '';
  if (mode === 'outOfLevel' && tok.isOutOfLevel) return 'hl-out';
  if (mode === 'targetBand' && (tok.isTargetBand || tok.isOutOfLevel)) {
    return tok.isOutOfLevel ? 'hl-out' : 'hl-target';
  }
  if (mode === 'discourse' && tok.isDiscourseMarker) return 'hl-discourse';
  if (mode === 'syntax' && (tok.isSubordinator || tok.isPassivePart)) return 'hl-syntax';
  return '';
}

export function InteractiveReader({
  originalMetrics,
  finalMetrics,
  targetLevel,
  diagnosisOnly = false,
  vocabMap = {},
  onAddVocab,
}) {
  const [enhanceMode, setEnhanceMode] = useState('outOfLevel');
  const [viewMode, setViewMode] = useState(diagnosisOnly ? 'single' : 'split');
  const [selectedWord, setSelectedWord] = useState(null);

  const renderParagraphs = (metrics, paneTag) =>
    metrics.paragraphs.map((para) => (
      <p key={`${paneTag}-${para.id}`}>
        {para.tokens.map((tok, idx) => {
          if (tok.type !== 'word') {
            return <span key={idx}>{tok.text}</span>;
          }
          const hlClass = getTokenHighlightClass(tok, enhanceMode);
          const isSelected = selectedWord && selectedWord.lower === tok.lower && selectedWord.pane === paneTag;
          return (
            <span
              key={idx}
              className={`word-tok ${hlClass} ${isSelected ? 'selected' : ''}`}
              onClick={() => setSelectedWord({ ...tok, pane: paneTag })}
              title={`${tok.lemma} · CEFR ${tok.cefr} · ${tok.syllables} 音节（点击查义与收藏）`}
            >
              {tok.text}
            </span>
          );
        })}
      </p>
    ));

  const isSaved = selectedWord && Boolean(vocabMap[selectedWord.lemma || selectedWord.lower]);

  return (
    <div>
      {/* Input Enhancement Toolbar */}
      <div className="reader-toolbar">
        <div className="enhance-pills">
          <span className="section-kicker" style={{ marginRight: 4 }}>
            <Sparkles size={13} /> 输入强化（INPUT ENHANCEMENT）：
          </span>
          {ENHANCE_MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              className={`enhance-pill ${enhanceMode === m.id ? 'active' : ''}`}
              onClick={() => setEnhanceMode(m.id)}
            >
              {m.label}
            </button>
          ))}
        </div>

        {!diagnosisOnly && finalMetrics && (
          <div style={{ display: 'flex', gap: 6 }}>
            <button
              type="button"
              className={`enhance-pill ${viewMode === 'split' ? 'active' : ''}`}
              onClick={() => setViewMode('split')}
            >
              <Columns2 size={12} style={{ verticalAlign: '-2px', marginRight: 4 }} />
              双栏对照
            </button>
            <button
              type="button"
              className={`enhance-pill ${viewMode === 'single' ? 'active' : ''}`}
              onClick={() => setViewMode('single')}
            >
              <Square size={12} style={{ verticalAlign: '-2px', marginRight: 4 }} />
              专注阅读分级版
            </button>
          </div>
        )}
      </div>

      {/* Reading Panes */}
      <div className={`reader-split ${viewMode === 'single' || diagnosisOnly ? 'single' : ''}`}>
        {(viewMode === 'split' || diagnosisOnly) && (
          <article className="passage-pane">
            <div className="pane-header">
              <h3 className="pane-title">原始文本（估计等级：{originalMetrics.estimatedCefr}）</h3>
              <span className="pane-stat-badge">
                FKGL {originalMetrics.fkgl} · {originalMetrics.wordCount} 词 · 均句长 {originalMetrics.mls}
              </span>
            </div>
            <div className="reading-prose">{renderParagraphs(originalMetrics, 'orig')}</div>
          </article>
        )}

        {!diagnosisOnly && finalMetrics && (
          <article className="passage-pane graded">
            <div className="pane-header">
              <h3 className="pane-title">CEFR {targetLevel} 分级精修版</h3>
              <span className={`pane-stat-badge ${finalMetrics.compliance.passed ? 'pass' : ''}`}>
                {finalMetrics.compliance.passed ? '✓ 校验达标' : '△ 已改善'} · FKGL {finalMetrics.fkgl} · 覆盖 {finalMetrics.targetCoverage}%
              </span>
            </div>
            <div className="reading-prose">{renderParagraphs(finalMetrics, 'graded')}</div>
          </article>
        )}
      </div>

      {/* Legend */}
      <div className="legend-bar">
        <span className="legend-item">
          <span className="legend-swatch" style={{ background: 'var(--accent-vermilion-soft)', border: '1px solid var(--accent-vermilion)' }} />
          高于 {targetLevel} 的超纲词
        </span>
        <span className="legend-item">
          <span className="legend-swatch" style={{ background: 'var(--accent-prussian-soft)', border: '1px solid var(--accent-prussian)' }} />
          {targetLevel} 目标级 i+1 核心词
        </span>
        <span className="legend-item">
          <span className="legend-swatch" style={{ background: 'var(--accent-ochre-soft)', border: '1px solid var(--accent-ochre)' }} />
          逻辑衔接词（Discourse Markers）
        </span>
        <span className="legend-item">
          <span className="legend-swatch" style={{ background: 'var(--accent-plum-soft)', border: '1px dashed var(--accent-plum)' }} />
          从句引导词 / 被动语态结构
        </span>
        <span style={{ marginLeft: 'auto', fontStyle: 'italic' }}>提示：点击文中任意英文单词可查看语言学属性并收藏至生词本</span>
      </div>

      {/* Click-to-Inspect Word Popover Card */}
      {selectedWord && (
        <div className="word-inspector" role="region" aria-label="单词语言学属性检查器">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div className="word-head">
              <span className="word-surface">{selectedWord.text}</span>
              <span className={`cefr-pill ${selectedWord.cefr}`}>CEFR {selectedWord.cefr}</span>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--ink-secondary)' }}>
                词元 lemma: <strong>{selectedWord.lemma}</strong> · {selectedWord.syllables} 音节 ·{' '}
                {selectedWord.isFunction ? '功能词' : '实词'}
              </span>
            </div>
            <div style={{ fontSize: 13.5, color: 'var(--ink-primary)' }}>
              {selectedWord.gloss ? (
                <>
                  <em style={{ color: 'var(--accent-prussian)', marginRight: 6 }}>{selectedWord.gloss.pos}</em>
                  <strong>{selectedWord.gloss.zh}</strong>
                </>
              ) : (
                <span style={{ color: 'var(--ink-secondary)' }}>
                  {selectedWord.isOutOfLevel
                    ? `该词属于 ${selectedWord.cefr} 级词汇，高于当前目标等级 ${targetLevel}，建议在课堂中提供语境支架或同义替换。`
                    : `该词位于 CEFR ${selectedWord.cefr} 级基础词库内，符合 ${targetLevel} 阅读负荷。`}
                </span>
              )}
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button
              type="button"
              className={isSaved ? 'btn-outline' : 'btn-primary'}
              style={{ padding: '7px 14px', fontSize: 13 }}
              onClick={() =>
                onAddVocab({
                  lemma: selectedWord.lemma || selectedWord.lower,
                  surface: selectedWord.text,
                  cefr: selectedWord.cefr,
                  pos: selectedWord.gloss?.pos || (selectedWord.isFunction ? 'func.' : 'lex.'),
                  zh:
                    selectedWord.gloss?.zh ||
                    `CEFR ${selectedWord.cefr} 级词条（${selectedWord.syllables} 音节，点击可在生词本复习）`,
                })
              }
            >
              {isSaved ? <Check size={14} /> : <BookmarkPlus size={14} />}
              {isSaved ? '已在生词本中' : '收录至生词本'}
            </button>
            <button
              type="button"
              className="btn-outline"
              style={{ padding: '7px 9px' }}
              onClick={() => setSelectedWord(null)}
              aria-label="关闭查词卡"
            >
              <X size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
