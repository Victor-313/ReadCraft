import { DEMO_CASES } from '../src/data/demoCases.js';
import { analyzeText, computeContentRetention } from '../src/engine/readability.js';

let failures = 0;

for (const c of DEMO_CASES) {
  console.log(`\n=== ${c.id} (${c.title}) ===`);
  const orig = analyzeText(c.originalText, 'B1');
  console.log(
    `Original: words=${orig.wordCount}, sents=${orig.sentenceCount}, FKGL=${orig.fkgl}, FRE=${orig.fre}, MLS=${orig.mls}, Sub=${orig.subordinationRatio}, Est=${orig.estimatedCefr}, CEFR=${JSON.stringify(orig.cefrPct)}`
  );

  for (const lvl of ['A2', 'B1', 'B2']) {
    const entry = c.levels[lvl];
    const r1 = analyzeText(entry.round1Draft, lvl, entry.glossary);
    const r2 = analyzeText(entry.round2Final, lvl, entry.glossary);
    const retention = computeContentRetention(c.originalText, entry.round2Final);

    console.log(
      `  [${lvl}] R1: FKGL=${r1.fkgl}, MLS=${r1.mls}, Cov=${r1.targetCoverage}%, Sub=${r1.subordinationRatio}, Pass=${r1.compliance.passed} (${r1.compliance.violations.length} violations)`
    );
    console.log(
      `  [${lvl}] R2: FKGL=${r2.fkgl}, MLS=${r2.mls}, Cov=${r2.targetCoverage}%, Sub=${r2.subordinationRatio}, Pass=${r2.compliance.passed}, Ret=${retention}%`
    );
    if (r1.compliance.passed) {
      console.error(`  !! WARNING: ${c.id} [${lvl}] R1 unexpectedly passed!`);
      failures++;
    }
    if (!r2.compliance.passed) {
      console.error(`  !! ERROR: ${c.id} [${lvl}] R2 failed:`, r2.compliance.violations);
      failures++;
    }
  }
}

if (failures > 0) {
  console.error(`\nVerification finished with ${failures} issue(s).`);
  process.exit(1);
} else {
  console.log('\nALL DEMO CASES PASSED MATHEMATICAL VERIFICATION!');
}
