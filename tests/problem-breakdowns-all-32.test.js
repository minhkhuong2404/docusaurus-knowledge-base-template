/**
 * Validation suite across ALL 32 Hello-Interview-style System Design problem breakdowns
 * (16 public + 16 synthesized original Principal-level guides).
 */

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const PB_DIR = path.join(ROOT, 'docs/technical-knowledge/system-design/problem-breakdowns');

const ALL_32 = [
  'ad-click-aggregator',
  'bitly',
  'dropbox',
  'gopuff',
  'ticketmaster',
  'fb-news-feed',
  'tinder',
  'leetcode',
  'whatsapp',
  'distributed-rate-limiter',
  'youtube',
  'fb-live-comments',
  'top-k',
  'uber',
  'web-crawler',
  'fb-post-search',
  'yelp',
  'instagram',
  'strava',
  'distributed-cache',
  'online-auction',
  'job-scheduler',
  'google-news',
  'camelcamelcamel',
  'notification-system',
  'robinhood',
  'google-docs',
  'payment-system',
  'metrics-monitoring',
  'online-chess',
  'chatgpt',
  'flash-sale',
];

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

describe('All 32 System Design Problem Breakdowns Format & MDX 3 Safety', () => {
  it('every breakdown exists, uses all 5 ProblemBreakdownWidgets, diagram, Playbook, and zero hazards', () => {
    const failures = [];

    for (const slug of ALL_32) {
      const filePath = path.join(PB_DIR, `${slug}.md`);
      if (!fs.existsSync(filePath)) {
        failures.push(`${slug}: file missing`);
        continue;
      }
      const content = fs.readFileSync(filePath, 'utf8');

      for (const req of [
        '<ProblemBreakdownHeader',
        '<TryItYourselfPrompt',
        '<SolutionTierAccordion',
        'tier="great"',
        '<PatternCallout',
        '<LevelExpectationsGrid',
      ]) {
        if (!content.includes(req)) failures.push(`${slug}: missing ${req}`);
      }

      if (!content.includes('tier="bad"') && !content.includes('tier="good"')) {
        failures.push(`${slug}: missing bad/good SolutionTierAccordion comparison`);
      }

      if (!content.includes('<AdClickAggregatorDiagram') && !content.includes('<SystemDesignArchitectureDiagram')) {
        failures.push(`${slug}: missing interactive architecture diagram`);
      }

      if (!/##\s+.*Senior\/Staff Interview Playbook/.test(content)) {
        failures.push(`${slug}: missing Senior/Staff Interview Playbook`);
      }
      const traps = content.match(/####\s+Trap\s+\d+:/g) || [];
      if (traps.length < 3) failures.push(`${slug}: only ${traps.length} traps (need >=3)`);

      if (!content.includes('Mid-Level Candidate Says') || !content.includes('Principal Candidate Demonstrates')) {
        failures.push(`${slug}: missing Mid-Level vs Principal Cheat Sheet`);
      }

      if (/hellointerview\.com/i.test(content)) failures.push(`${slug}: contains hellointerview.com URL`);
      if (content.includes('┌──')) failures.push(`${slug}: contains legacy ASCII box art`);
      if (content.includes('<!--')) failures.push(`${slug}: contains MDX-unsafe HTML comment <!--`);

      const fences = content.match(/^\s*```/gm) || [];
      if (fences.length % 2 !== 0) failures.push(`${slug}: unbalanced code fences (${fences.length})`);

      const proseOnly = stripCodeFences(content).replace(/`[^`]*`/g, '');
      const badLtDigit = proseOnly.match(/<\d/g);
      if (badLtDigit) failures.push(`${slug}: bare <digit in prose: ${badLtDigit.join(', ')}`);

      // Check JSX <SolutionTierAccordion> / <TryItYourselfPrompt> bodies for unescaped {word}
      const jsxBlocks = content.match(/<(?:SolutionTierAccordion|TryItYourselfPrompt)\b[\s\S]*?<\/(?:SolutionTierAccordion|TryItYourselfPrompt)>/g) || [];
      for (const blk of jsxBlocks) {
        const inner = blk
          .replace(/^<(?:SolutionTierAccordion|TryItYourselfPrompt)\b[\s\S]*?(?:defaultOpen=\{(?:true|false)\}\s*)?>/, '')
          .replace(/<\/(?:SolutionTierAccordion|TryItYourselfPrompt)>$/, '');
        const innerNoAttrs = inner.replace(/\bdefaultOpen=\{(?:true|false)\}/g, '');
        const innerNoCode = innerNoAttrs.replace(/<code>[\s\S]*?<\/code>/g, '');
        const badBrace = innerNoCode.match(/\{[a-zA-Z_$][a-zA-Z0-9_$]*\}/g);
        if (badBrace) failures.push(`${slug}: unescaped JSX brace expression in accordion/prompt: ${badBrace.join(', ')}`);
      }
    }

    assert.deepEqual(failures, [], `Problem breakdown validation failures:\n${failures.join('\n')}`);
  });
});
