import React, { useState } from 'react';
import { BookmarkPlus, Check, CheckCircle2, Eye, RotateCcw } from 'lucide-react';

export function TeachingKit({
  questions = [],
  glossary = {},
  microExercises = [],
  targetLevel,
  vocabMap = {},
  onAddVocab,
}) {
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [revealedEx, setRevealedEx] = useState({});

  const correctCount = questions.reduce(
    (sum, q, i) => (answers[i] === q.answer ? sum + 1 : sum),
    0
  );

  const glossaryEntries = Object.entries(glossary || {});

  return (
    <div className="kit-grid">
      {/* Left: Interactive Graded Reading Comprehension Quiz */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
          <div>
            <div className="section-kicker">GRADED COMPREHENSION · 分层阅读理解测验</div>
            <div style={{ fontSize: 12.5, color: 'var(--ink-secondary)' }}>
              针对 CEFR {targetLevel} 文本命制的主旨、细节与批判性推理题
            </div>
          </div>
          {questions.length > 0 && (
            <div style={{ display: 'flex', gap: 8 }}>
              {submitted ? (
                <button
                  type="button"
                  className="btn-outline"
                  onClick={() => {
                    setAnswers({});
                    setSubmitted(false);
                  }}
                >
                  <RotateCcw size={13} /> 重做测验
                </button>
              ) : (
                <button
                  type="button"
                  className="btn-primary"
                  style={{ padding: '7px 14px', fontSize: 13 }}
                  onClick={() => setSubmitted(true)}
                  disabled={Object.keys(answers).length === 0}
                >
                  <CheckCircle2 size={14} /> 提交核对答案
                </button>
              )}
            </div>
          )}
        </div>

        {submitted && questions.length > 0 && (
          <div
            style={{
              padding: '10px 14px',
              marginBottom: 14,
              borderRadius: 6,
              background: correctCount === questions.length ? 'var(--accent-sage-soft)' : 'var(--accent-ochre-soft)',
              fontFamily: 'var(--font-mono)',
              fontSize: 13,
              fontWeight: 600,
            }}
          >
            测验得分：{correctCount} / {questions.length}（正确率 {Math.round((correctCount / questions.length) * 100)}%）
          </div>
        )}

        {questions.length === 0 ? (
          <div className="quiz-card" style={{ color: 'var(--ink-muted)', fontSize: 13.5 }}>
            暂无配套理解题（请运行完整 Agent 分级改写闭环以生成题目）。
          </div>
        ) : (
          questions.map((q, qIdx) => {
            const chosen = answers[qIdx];
            return (
              <div key={qIdx} className="quiz-card">
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                  <span className="pane-stat-badge">{q.type || '阅读理解'}</span>
                  <strong style={{ fontSize: 14.5, fontFamily: 'var(--font-reading)' }}>
                    {qIdx + 1}. {q.question}
                  </strong>
                </div>

                <div>
                  {(q.options || []).map((opt, optIdx) => {
                    let cls = 'quiz-option';
                    if (submitted) {
                      if (optIdx === q.answer) cls += ' correct';
                      else if (chosen === optIdx) cls += ' wrong';
                    } else if (chosen === optIdx) {
                      cls += ' selected';
                    }
                    return (
                      <button
                        key={optIdx}
                        type="button"
                        className={cls}
                        onClick={() => {
                          if (!submitted) setAnswers((prev) => ({ ...prev, [qIdx]: optIdx }));
                        }}
                      >
                        <strong style={{ fontFamily: 'var(--font-mono)' }}>
                          {String.fromCharCode(65 + optIdx)}.
                        </strong>
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>

                {submitted && (
                  <div
                    style={{
                      marginTop: 10,
                      padding: '8px 12px',
                      borderRadius: 6,
                      background: 'var(--bg-subtle)',
                      fontSize: 12.5,
                      color: 'var(--ink-primary)',
                    }}
                  >
                    <strong>答案 {String.fromCharCode(65 + q.answer)} 解析：</strong>
                    {q.explanation}
                  </div>
                )}
              </div>
            );
          })
        )}

        {/* Language Structure Micro-Exercises */}
        {microExercises.length > 0 && (
          <div style={{ marginTop: 22 }}>
            <div className="section-kicker">FORM-FOCUSED MICRO-EXERCISES · 句法与词汇微练习</div>
            {microExercises.map((ex, idx) => (
              <div key={idx} className="micro-ex-card">
                <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--accent-prussian)', marginBottom: 4 }}>
                  训练焦点：{ex.focus}
                </div>
                <div style={{ fontSize: 14, fontFamily: 'var(--font-reading)', marginBottom: 10 }}>
                  {ex.prompt}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                  <span style={{ fontSize: 12, color: 'var(--ink-muted)' }}>提示：{ex.hint}</span>
                  <button
                    type="button"
                    className="btn-outline"
                    style={{ padding: '4px 10px', fontSize: 12 }}
                    onClick={() => setRevealedEx((p) => ({ ...p, [idx]: !p[idx] }))}
                  >
                    <Eye size={12} /> {revealedEx[idx] ? '隐藏答案' : '查看参考答案'}
                  </button>
                </div>
                {revealedEx[idx] && (
                  <div
                    style={{
                      marginTop: 8,
                      padding: '6px 10px',
                      borderRadius: 5,
                      background: 'var(--accent-sage-soft)',
                      color: 'var(--accent-sage)',
                      fontFamily: 'var(--font-mono)',
                      fontSize: 13,
                      fontWeight: 600,
                    }}
                  >
                    参考答案：{ex.answer}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Right: i+1 Vocabulary Scaffolding Cards */}
      <div>
        <div className="section-kicker" style={{ marginBottom: 4 }}>
          I+1 VOCABULARY SCAFFOLDING · 核心语境词卡
        </div>
        <div style={{ fontSize: 12.5, color: 'var(--ink-secondary)', marginBottom: 14 }}>
          点击“收藏”即可永久存入右上角「生词本」（支持复习计数与 CSV 导出）
        </div>

        <div className="vocab-card-grid">
          {glossaryEntries.length === 0 ? (
            <div className="vocab-card" style={{ color: 'var(--ink-muted)', fontSize: 13 }}>
              暂无核心词卡（可在「双栏对照」中点击任意单词手动收录至生词本）。
            </div>
          ) : (
            glossaryEntries.map(([word, info]) => {
              const saved = Boolean(vocabMap[word.toLowerCase()]);
              return (
                <div key={word} className="vocab-card">
                  <div>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                      <strong style={{ fontFamily: 'var(--font-reading)', fontSize: 16 }}>{word}</strong>
                      <em style={{ fontSize: 12, color: 'var(--accent-prussian)' }}>{info.pos || ''}</em>
                    </div>
                    <div style={{ fontSize: 13, color: 'var(--ink-secondary)', marginTop: 2 }}>{info.zh}</div>
                  </div>
                  <button
                    type="button"
                    className="btn-outline"
                    style={{ padding: '5px 10px', fontSize: 12, flexShrink: 0 }}
                    onClick={() =>
                      onAddVocab({
                        lemma: word.toLowerCase(),
                        surface: word,
                        cefr: targetLevel,
                        pos: info.pos || 'lex.',
                        zh: info.zh,
                      })
                    }
                  >
                    {saved ? <Check size={13} color="#2f6649" /> : <BookmarkPlus size={13} />}
                    {saved ? '已收' : '收藏'}
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
