#!/usr/bin/env node
/**
 * Scans docs/ for markdown pages that have NO interactive diagram yet, finds static ASCII
 * hierarchy/arrow diagram blocks, and transforms them into <InteractiveFlowDiagram /> JSX.
 */
const fs = require('node:fs');
const path = require('node:path');

const DOCS_DIR = path.join(process.cwd(), 'docs');
const ARROW_OR_BOX_RE = /[┌┐└┘├┤┬┴┼─│▲▼►◄→←↑↓➔➜⟶]|──>|-->|<--/;
const HIERARCHY_RE = /[├└│▲▼]/;
const PURE_CONNECTOR_RE = /^[\s┌┐└┘├┤┬┴┼─│▲▼►◄→←↑↓➔➜⟶|+\-=:.*~^\\\/]+$/;
const EMOJI_RE = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0F]/gu;

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) walk(full, out);
    else if (e.name.endsWith('.md') || e.name.endsWith('.mdx')) out.push(full);
  }
  return out;
}

function getNearestHeading(textBefore, fallbackTitle) {
  const lines = textBefore.split(/\r?\n/);
  for (let i = lines.length - 1; i >= 0; i--) {
    const m = lines[i].match(/^#{1,5}\s+(.+)$/);
    if (m) {
      const cleaned = m[1]
        .replace(/[`*_~]/g, '')
        .replace(EMOJI_RE, '')
        .replace(/^\d+\.\s*/, '')
        .trim();
      if (cleaned.length >= 3) return cleaned;
    }
  }
  return fallbackTitle;
}

function parseAsciiBlockToNodes(body) {
  const rawLines = body.split(/\r?\n/);
  const isHierarchy = HIERARCHY_RE.test(body);
  const parsed = [];

  for (const rawLine of rawLines) {
    if (!rawLine.trim() || PURE_CONNECTOR_RE.test(rawLine)) continue;

    // Estimate hierarchy indentation level
    const leadMatch = rawLine.match(/^([\s│├└─┬┴┼]*)/);
    const leadLen = leadMatch ? leadMatch[1].length : 0;
    const level = isHierarchy ? Math.min(3, Math.floor(leadLen / 3)) : 0;

    // Clean decorative box/tree chars while keeping meaningful text & arrow semantics
    let cleaned = rawLine
      .replace(/[┌┐└┘├┤┬┴┼─│▲▼►◄]+/g, ' ')
      .replace(/^\s*[-+*•]\s+/, '')
      .replace(/\s+/g, ' ')
      .trim();

    if (!cleaned || cleaned.length < 2) continue;

    // Split label vs sub-explanation on common delimiters
    let label = cleaned;
    let sub = '';

    const splitters = [' ← ', ' → ', ' ➔ ', ' -> ', ' — ', ' - '];
    for (const sep of splitters) {
      const idx = cleaned.indexOf(sep);
      if (idx > 2 && idx < cleaned.length - sep.length - 1) {
        label = cleaned.slice(0, idx).trim();
        sub = cleaned.slice(idx + sep.length).trim();
        break;
      }
    }

    if (!sub) {
      const parenMatch = cleaned.match(/^(.+?)\s+\(([^()]{4,})\)$/);
      if (parenMatch) {
        label = parenMatch[1].trim();
        sub = parenMatch[2].trim();
      }
    }

    // If a single line has a horizontal chain "A → B → C" (3+ segments) and few total lines, split into sequential nodes
    if (!isHierarchy && rawLines.filter((l) => l.trim() && !PURE_CONNECTOR_RE.test(l)).length <= 3) {
      const chainParts = cleaned.split(/\s*(?:→|➔|──>|-->|->)\s*/).filter((p) => p.trim().length >= 2);
      if (chainParts.length >= 3 && chainParts.length <= 7) {
        for (const part of chainParts) {
          parsed.push({ label: part.trim(), sub: '', detail: cleaned, level: 0 });
        }
        continue;
      }
    }

    parsed.push({
      label,
      sub,
      detail: cleaned,
      level,
    });
  }

  if (parsed.length < 2) return null;

  // Respect editorial density (max 9 primary nodes) by folding overflow details into node #9
  let finalNodes = parsed;
  if (parsed.length > 9) {
    finalNodes = parsed.slice(0, 9);
    const overflow = parsed
      .slice(9)
      .map((n) => n.detail)
      .join(' · ');
    finalNodes[8] = {
      ...finalNodes[8],
      detail: `${finalNodes[8].detail} · Additional stages: ${overflow}`,
    };
  }

  return {
    variant: isHierarchy ? 'hierarchy' : 'flow',
    nodes: finalNodes.map((n) => {
      const obj = { label: n.label };
      if (n.sub) obj.sub = n.sub;
      if (n.detail && n.detail !== n.label && n.detail !== n.sub) obj.detail = n.detail;
      if (isHierarchy && n.level > 0) obj.level = n.level;
      return obj;
    }),
  };
}

function addImportAfterFrontmatter(src, importLine) {
  if (src.includes(importLine)) return src;
  const fmMatch = src.match(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/);
  if (fmMatch) {
    const end = fmMatch[0].length;
    return src.slice(0, end) + importLine + '\n\n' + src.slice(end);
  }
  return importLine + '\n\n' + src;
}

function main() {
  const files = walk(DOCS_DIR);
  const importLine = "import InteractiveFlowDiagram from '@site/src/components/InteractiveFlowDiagram';";
  let pagesTransformed = 0;
  let blocksTransformed = 0;

  for (const file of files) {
    const orig = fs.readFileSync(file, 'utf8');
    // Only transform pages that do NOT already have an interactive diagram
    if (/import\s+\w+Diagram\s+from/.test(orig)) continue;

    const fallbackTitle = path
      .basename(file, path.extname(file))
      .replace(/[-_]+/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase());

    const fenceRe = /^```([a-zA-Z0-9_-]*)\r?\n([\s\S]*?)^```/gm;
    let m;
    const replacements = [];

    while ((m = fenceRe.exec(orig)) !== null) {
      const lang = (m[1] || '').toLowerCase();
      if (lang && !['text', 'txt', 'ascii', 'plaintext', 'diagram'].includes(lang)) continue;
      const body = m[2];
      const lines = body.split(/\r?\n/);
      if (lines.length < 3) continue;
      const visualLines = lines.filter((l) => ARROW_OR_BOX_RE.test(l)).length;
      if (visualLines < 2) continue;

      const parsed = parseAsciiBlockToNodes(body);
      if (!parsed) continue;

      const heading = getNearestHeading(orig.slice(0, m.index), fallbackTitle);
      const jsx = `<InteractiveFlowDiagram\n  title={${JSON.stringify(heading)}}\n  variant={${JSON.stringify(parsed.variant)}}\n  nodes={${JSON.stringify(parsed.nodes)}}\n/>`;

      replacements.push({
        start: m.index,
        end: m.index + m[0].length,
        jsx,
      });
    }

    if (replacements.length === 0) continue;

    let updated = orig;
    for (let i = replacements.length - 1; i >= 0; i--) {
      const r = replacements[i];
      updated = updated.slice(0, r.start) + r.jsx + updated.slice(r.end);
    }

    updated = addImportAfterFrontmatter(updated, importLine);
    fs.writeFileSync(file, updated, 'utf8');
    pagesTransformed++;
    blocksTransformed += replacements.length;
  }

  console.log(JSON.stringify({ pagesTransformed, blocksTransformed }));
}

main();
