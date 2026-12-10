// Export Utilities: Printable Classroom Handout (HTML), Markdown Lesson Plan, JSON Metrics, AI Transparency Statement

export function downloadFile(filename, content, mimeType = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function buildMarkdownLesson(result, title = 'ReadCraft Graded Reading Handout') {
  const { targetLevel, originalMetrics: om, finalMetrics: fm, finalText, glossary, questions, microExercises } = result;
  const glossRows = Object.entries(glossary || {})
    .map(([w, info]) => `| **${w}** | \`${info.pos || '-'}\` | ${info.zh} |`)
    .join('\n');

  const qBlocks = (questions || [])
    .map(
      (q, i) =>
        `### Q${i + 1}. [${q.type}] ${q.question}\n` +
        q.options.map((opt, idx) => `- ${String.fromCharCode(65 + idx)}. ${opt}`).join('\n') +
        `\n\n> **参考答案**：${String.fromCharCode(65 + q.answer)} ｜ **解析**：${q.explanation}\n`
    )
    .join('\n');

  const exBlocks = (microExercises || [])
    .map(
      (ex, i) =>
        `${i + 1}. **${ex.focus}**\n   - 题目：${ex.prompt}\n   - 答案：\`${ex.answer}\`（提示：${ex.hint}）`
    )
    .join('\n');

  return `# ${title}（CEFR ${targetLevel} 分级阅读讲义）

> 由 **ReadCraft 分级阅读工坊** 生成并经确定性语言学指标校验通过。

## 一、语言学量化对照（Before vs. After）

| 指标 | 原文（估计 ${om.estimatedCefr}） | ${targetLevel} 分级版 | 变化 |
| --- | :---: | :---: | :---: |
| Flesch-Kincaid 年级 (FKGL) | ${om.fkgl} | **${fm.fkgl}** | ${(fm.fkgl - om.fkgl).toFixed(2)} |
| Flesch 阅读易度 (FRE) | ${om.fre} | **${fm.fre}** | +${(fm.fre - om.fre).toFixed(1)} |
| 平均句长 (MLS, 词/句) | ${om.mls} | **${fm.mls}** | ${(fm.mls - om.mls).toFixed(1)} |
| 从句密度 (从属标记/句) | ${om.subordinationRatio} | **${fm.subordinationRatio}** | ${(fm.subordinationRatio - om.subordinationRatio).toFixed(2)} |
| ${targetLevel} 及以下词汇覆盖率 | ${om.targetCoverage}% | **${fm.targetCoverage}%** | +${(fm.targetCoverage - om.targetCoverage).toFixed(1)}% |
| 词汇多样性 (Root TTR) | ${om.rttr} | **${fm.rttr}** | ${(fm.rttr - om.rttr).toFixed(2)} |

## 二、CEFR ${targetLevel} 分级阅读正文

${finalText}

## 三、核心词汇支架（i+1 Glossary）

| 词汇 | 词性 | 语境释义 |
| --- | :---: | --- |
${glossRows || '| （暂无词条） | - | - |'}

## 四、分层阅读理解测验

${qBlocks || '（暂无题目）'}

## 五、语言结构微练习

${exBlocks || '（暂无练习）'}

---

## 六、AI 辅助使用声明与效度校验说明（学术诚信规范）

- **使用工具**：ReadCraft 分级阅读工坊（运行模式：${result.mode === 'live-api' ? `实时 API · ${result.modelName}` : '离线校验演示模式'}）
- **自动化环节**：原文可读性与 CEFR 词汇分析、多轮分级改写、确定性规则复检、配套题库草案生成。
- **人工核验建议**：自动指标（FKGL/CEFR 覆盖率）仅反映表层语言复杂度，无法替代教师对背景知识负荷、逻辑连贯性与文化语境的最终判断；课堂使用前请人工抽检译义与选项干扰项。
`;
}

export function buildPrintableHtml(result, title = 'ReadCraft Graded Reading Worksheet') {
  const { targetLevel, originalMetrics: om, finalMetrics: fm, finalText, glossary, questions } = result;
  const paragraphsHtml = finalText
    .split(/\n\s*\n+/)
    .map((p) => `<p>${p.replace(/</g, '&lt;')}</p>`)
    .join('\n');

  const vocabHtml = Object.entries(glossary || {})
    .map(
      ([w, info]) =>
        `<div class="vocab-item"><strong>${w}</strong> <em>${info.pos || ''}</em> — ${info.zh}</div>`
    )
    .join('');

  const questionsHtml = (questions || [])
    .map(
      (q, i) => `
      <div class="q-box">
        <div class="q-title"><strong>${i + 1}.</strong> [${q.type}] ${q.question}</div>
        <ol type="A">${q.options.map((o) => `<li>${o}</li>`).join('')}</ol>
      </div>`
    )
    .join('');

  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<title>${title} - CEFR ${targetLevel}</title>
<style>
  body { font-family: Georgia, "Noto Serif SC", serif; color: #1c1917; max-width: 780px; margin: 36px auto; padding: 0 24px; line-height: 1.75; }
  header { border-bottom: 2px solid #1c1917; padding-bottom: 12px; margin-bottom: 24px; display: flex; justify-content: space-between; align-items: baseline; }
  h1 { font-size: 22px; margin: 0; }
  .badge { font-family: monospace; font-size: 12px; border: 1px solid #b83b24; color: #b83b24; padding: 3px 8px; }
  .metrics { font-family: monospace; font-size: 12px; background: #f7f4ec; padding: 10px 14px; border-left: 3px solid #b83b24; margin-bottom: 22px; }
  p { margin: 0 0 14px; font-size: 16px; }
  h2 { font-size: 15px; text-transform: uppercase; letter-spacing: 0.06em; border-bottom: 1px solid #d6cbb8; padding-bottom: 4px; margin-top: 28px; }
  .vocab-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 18px; font-size: 14px; }
  .q-box { margin-bottom: 16px; font-size: 14px; }
  .q-box ol { margin: 6px 0 0 20px; }
  footer { margin-top: 36px; padding-top: 12px; border-top: 1px dashed #a8a29e; font-size: 12px; color: #57534e; }
  @media print { body { margin: 12px; } }
</style>
</head>
<body>
  <header>
    <h1>${title}</h1>
    <span class="badge">CEFR ${targetLevel} · FKGL ${fm.fkgl} · Coverage ${fm.targetCoverage}%</span>
  </header>
  <div class="metrics">
    Linguistic Profile: Original FKGL ${om.fkgl} (MLS ${om.mls}) → Graded ${targetLevel} FKGL ${fm.fkgl} (MLS ${fm.mls}, ${fm.wordCount} words, ${fm.targetCoverage}% within ${targetLevel}).
  </div>
  <section>${paragraphsHtml}</section>
  <h2>Key Vocabulary (i+1 Support)</h2>
  <div class="vocab-grid">${vocabHtml}</div>
  <h2>Reading Comprehension</h2>
  ${questionsHtml}
  <footer>Generated by ReadCraft 分级阅读工坊 · 打印提示：按 Ctrl/Cmd + P 即可保存为 PDF 课堂讲义。</footer>
</body>
</html>`;
}
