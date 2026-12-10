import React, { useState } from 'react';
import { Download, KeyRound, Plus, ShieldCheck, Trash2, X, BookMarked } from 'lucide-react';
import { API_PRESETS } from '../engine/agentRunner.js';
import { downloadFile } from '../utils/exportKit.js';

export function ApiSettingsModal({ config, onSave, onClose }) {
  const [draft, setDraft] = useState(config);

  const applyPreset = (preset) => {
    setDraft((prev) => ({
      ...prev,
      enabled: true,
      baseUrl: preset.baseUrl,
      model: preset.model,
    }));
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" role="dialog" aria-modal="true" aria-label="大模型 API 与运行模式配置" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <KeyRound size={18} color="var(--accent-vermilion)" />
            <h3 style={{ margin: 0, fontFamily: 'Noto Serif SC, serif', fontSize: 18 }}>
              大模型 API 与运行模式配置
            </h3>
          </div>
          <button type="button" className="btn-outline" style={{ padding: '4px 8px' }} onClick={onClose}>
            <X size={15} />
          </button>
        </div>

        <div
          style={{
            padding: '10px 12px',
            borderRadius: 6,
            background: 'var(--accent-sage-soft)',
            fontSize: 12.5,
            color: '#1e4631',
            display: 'flex',
            gap: 8,
            marginBottom: 16,
          }}
        >
          <ShieldCheck size={16} style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong>密钥安全铁律（单元05）：</strong>API Key 仅存储在您的浏览器本地 <code>localStorage</code>，直接从浏览器请求您指定的端点，绝不经过任何中转后端或写入代码仓库。
          </div>
        </div>

        <div className="form-field">
          <label>运行模式切换</label>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              className={`preset-chip ${!draft.enabled ? 'active' : ''}`}
              style={{ flex: 1, textAlign: 'center' }}
              onClick={() => setDraft((p) => ({ ...p, enabled: false }))}
            >
              离线演示模式（免 Key · 3套真实验证案例）
            </button>
            <button
              type="button"
              className={`preset-chip ${draft.enabled ? 'active' : ''}`}
              style={{ flex: 1, textAlign: 'center' }}
              onClick={() => setDraft((p) => ({ ...p, enabled: true }))}
            >
              实时 API 模式（任意英文自定义改写）
            </button>
          </div>
        </div>

        {draft.enabled && (
          <>
            <div className="form-field">
              <label>快速填充课程常用端点</label>
              <div className="preset-strip">
                {API_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    className={`preset-chip ${draft.baseUrl === p.baseUrl ? 'active' : ''}`}
                    onClick={() => applyPreset(p)}
                  >
                    {p.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-field">
              <label>Base URL（OpenAI 兼容接口地址）</label>
              <input
                type="text"
                className="form-input"
                value={draft.baseUrl}
                onChange={(e) => setDraft((p) => ({ ...p, baseUrl: e.target.value }))}
                placeholder="https://api.deepseek.com/v1"
              />
            </div>

            <div className="form-field">
              <label>模型名称（Model ID）</label>
              <input
                type="text"
                className="form-input"
                value={draft.model}
                onChange={(e) => setDraft((p) => ({ ...p, model: e.target.value }))}
                placeholder="deepseek-chat"
              />
            </div>

            <div className="form-field">
              <label>API Key（本地 Ollama 可留空）</label>
              <input
                type="password"
                className="form-input"
                value={draft.apiKey}
                onChange={(e) => setDraft((p) => ({ ...p, apiKey: e.target.value }))}
                placeholder="sk-..."
              />
            </div>
          </>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 18 }}>
          <button type="button" className="btn-outline" onClick={onClose}>
            取消
          </button>
          <button
            type="button"
            className="btn-primary"
            onClick={() => {
              onSave(draft);
              onClose();
            }}
          >
            保存配置
          </button>
        </div>
      </div>
    </div>
  );
}

export function VocabDrawerModal({ vocabMap, onReview, onRemove, onClose }) {
  const [filterCefr, setFilterCefr] = useState('ALL');
  const entries = Object.values(vocabMap || {}).sort((a, b) => (b.addedAt || 0) - (a.addedAt || 0));
  const filtered = filterCefr === 'ALL' ? entries : entries.filter((e) => e.cefr === filterCefr);

  const exportCsv = () => {
    const header = 'Lemma,Surface,CEFR,POS,Meaning,ReviewCount,AddedDate\n';
    const rows = entries
      .map(
        (e) =>
          `"${e.lemma}","${e.surface}","${e.cefr}","${e.pos || ''}","${(e.zh || '').replace(/"/g, '""')}",${e.reviewCount || 0},"${e.addedDate || ''}"`
      )
      .join('\n');
    downloadFile('readcraft-vocabulary.csv', '\uFEFF' + header + rows, 'text/csv;charset=utf-8');
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" role="dialog" aria-modal="true" aria-label="个人生词本" style={{ maxWidth: 620 }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <BookMarked size={18} color="var(--accent-vermilion)" />
            <h3 style={{ margin: 0, fontFamily: 'Noto Serif SC, serif', fontSize: 18 }}>
              个人生词本（持久化学习记忆 · {entries.length} 词）
            </h3>
          </div>
          <button type="button" className="btn-outline" style={{ padding: '4px 8px' }} onClick={onClose}>
            <X size={15} />
          </button>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 14 }}>
          <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
            {['ALL', 'A2', 'B1', 'B2', 'C1', 'C2'].map((lvl) => (
              <button
                key={lvl}
                type="button"
                className={`enhance-pill ${filterCefr === lvl ? 'active' : ''}`}
                onClick={() => setFilterCefr(lvl)}
              >
                {lvl === 'ALL' ? '全部' : lvl}
              </button>
            ))}
          </div>
          <button type="button" className="btn-outline" onClick={exportCsv} disabled={entries.length === 0}>
            <Download size={13} /> 导出 CSV 词表
          </button>
        </div>

        {filtered.length === 0 ? (
          <div style={{ padding: '28px 16px', textAlign: 'center', color: 'var(--ink-muted)', fontSize: 13.5 }}>
            暂无收录词条。在阅读界面点击任意英文单词，或在「配套教学与测验」点击词卡收藏，即可自动保存在本地浏览器记忆中。
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {filtered.map((item) => (
              <div key={item.lemma} className="vocab-card">
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <strong style={{ fontFamily: 'var(--font-reading)', fontSize: 16 }}>{item.surface}</strong>
                    <span className={`cefr-pill ${item.cefr}`}>{item.cefr}</span>
                    <em style={{ fontSize: 12, color: 'var(--accent-prussian)' }}>{item.pos}</em>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--ink-muted)' }}>
                      已复习 {item.reviewCount || 0} 次
                    </span>
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--ink-secondary)', marginTop: 3 }}>{item.zh}</div>
                </div>
                <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                  <button
                    type="button"
                    className="btn-outline"
                    style={{ padding: '4px 9px', fontSize: 12 }}
                    onClick={() => onReview(item.lemma)}
                  >
                    <Plus size={12} /> 复习
                  </button>
                  <button
                    type="button"
                    className="btn-outline"
                    style={{ padding: '4px 8px', color: 'var(--accent-vermilion)' }}
                    onClick={() => onRemove(item.lemma)}
                    aria-label="删除词条"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
