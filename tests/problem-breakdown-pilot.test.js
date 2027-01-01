/**
 * Validation suite for the pilot Hello-Interview-style System Design problem breakdown
 * (ad-click-aggregator.md) and its reusable ProblemBreakdownWidgets + AdClickAggregatorDiagram.
 */

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');

function stripCodeFences(markdown) {
  const lines = markdown.split(/\r?\n/);
  const kept = [];
  let inFence = false;
  for (const line of lines) {
    if (/^\s*```/.test(line)) {
      inFence = !inFence;
      continue;
    }
    if (!inFence) kept.push(line);
  }
  return kept.join('\n');
}

describe('System Design Problem Breakdown Pilot (ad-click-aggregator)', () => {
  it('ProblemBreakdownWidgets exports all 5 reusable components with light-theme overrides', () => {
    const tsxPath = path.join(ROOT, 'src/components/ProblemBreakdownWidgets.tsx');
    const cssPath = path.join(ROOT, 'src/components/ProblemBreakdownWidgets.module.css');
    assert.ok(fs.existsSync(tsxPath), 'ProblemBreakdownWidgets.tsx missing');
    assert.ok(fs.existsSync(cssPath), 'ProblemBreakdownWidgets.module.css missing');

    const tsx = fs.readFileSync(tsxPath, 'utf8');
    const css = fs.readFileSync(cssPath, 'utf8');

    for (const sym of [
      'ProblemBreakdownHeader',
      'TryItYourselfPrompt',
      'SolutionTierAccordion',
      'PatternCallout',
      'LevelExpectationsGrid',
    ]) {
      assert.ok(tsx.includes(`export function ${sym}`), `Missing export: ${sym}`);
    }

    assert.ok(css.includes(":global([data-theme='light'])"), 'Missing light-theme overrides');
    assert.ok(css.includes('#0f172a'), 'Missing dark primary text token for light mode');
    assert.ok(css.includes('#F7FDF9'), 'Missing mint surface token for light mode');
    assert.ok(css.includes('#f3e8ff'), 'Missing purple pattern pill token for light mode');
  });

  it('AdClickAggregatorDiagram satisfies dark telemetry, SVG marker, and readability invariants', () => {
    const diagPath = path.join(ROOT, 'src/components/AdClickAggregatorDiagram.tsx');
    assert.ok(fs.existsSync(diagPath), 'AdClickAggregatorDiagram.tsx missing');

    const src = fs.readFileSync(diagPath, 'utf8');
    assert.ok(src.includes('className="interactive-diagram-container"'));
    assert.ok(src.includes('className="interactive-diagram-header"'));
    assert.ok(src.includes('interactive-diagram-flowing-path'));
    assert.ok(src.includes('viewBox="0 0 10 10"'));
    assert.ok(src.includes('d="M 0 1.5 L 9 5 L 0 8.5 z"'));
    assert.ok(!/<text\b[^>]*fontSize=(?:(["'])(8|8\.5|9|9\.5)(px)?\1|\{\s*(8|8\.5|9|9\.5)\s*\})/i.test(src));

    const hdr = src.match(/className="interactive-diagram-header"[\s\S]{0,600}<\/div>/);
    assert.ok(hdr && hdr[0].includes('<svg') && !/[\u{1F300}-\u{1FAFF}]/u.test(hdr[0]), 'Header needs SVG icon and zero emoji');
  });

  it('ad-click-aggregator.md implements the full breakdown format cleanly with MDX 3 safety', () => {
    const docPath = path.join(ROOT, 'docs/technical-knowledge/system-design/problem-breakdowns/ad-click-aggregator.md');
    const content = fs.readFileSync(docPath, 'utf8');

    for (const widget of [
      '<ProblemBreakdownHeader',
      '<TryItYourselfPrompt',
      '<SolutionTierAccordion',
      'tier="bad"',
      'tier="good"',
      'tier="great"',
      '<PatternCallout',
      '<LevelExpectationsGrid',
      '<AdClickAggregatorDiagram',
    ]) {
      assert.ok(content.includes(widget), `Pilot page missing ${widget}`);
    }

    assert.ok(/##\s+.*Senior\/Staff Interview Playbook/.test(content), 'Missing Playbook section');
    assert.ok((content.match(/####\s+Trap\s+\d+:/g) || []).length >= 3, 'Need >=3 interviewer traps');
    assert.ok(content.includes('Mid-Level Candidate Says') && content.includes('Principal Candidate Demonstrates'));

    // Hygiene & MDX 3 invariants
    assert.ok(!/hellointerview\.com/i.test(content), 'Must not include external hellointerview.com URLs');
    assert.ok(!content.includes('┌──'), 'Legacy ASCII box art must be replaced');
    assert.ok(!content.includes('<!--'), 'Zero HTML comments allowed in MDX 3');
    const fences = content.match(/^\s*```/gm) || [];
    assert.strictEqual(fences.length % 2, 0, 'Unbalanced code fences');

    const proseOnly = stripCodeFences(content).replace(/`[^`]*`/g, '');
    assert.strictEqual(proseOnly.match(/<\d/g), null, 'Found bare <digit in prose');
  });
});
