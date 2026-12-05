const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const COMPONENTS_DIR = path.join(process.cwd(), 'src', 'components');
const DIAGRAM_FILES = fs.readdirSync(COMPONENTS_DIR).filter((f) => f.endsWith('Diagram.tsx')).sort();

describe('Interactive Diagrams Readability & Dark Telemetry Invariants', () => {
  it('ensures zero diagrams use dim dark-slate fills (#475569, #334155, #1e293b, #64748b) on SVG <text> nodes', () => {
    const offenders = [];
    for (const file of DIAGRAM_FILES) {
      const src = fs.readFileSync(path.join(COMPONENTS_DIR, file), 'utf8');
      if (/<text\b[^>]*fill=(["'])(#475569|#334155|#1e293b|#64748b)\1/i.test(src)) {
        offenders.push(file);
      }
    }
    assert.deepEqual(offenders, [], `Found low-contrast SVG <text> fills in: ${offenders.join(', ')}`);
  });

  it('ensures zero diagrams use microscopic SVG <text> fontSize <= 9.5px', () => {
    const offenders = [];
    for (const file of DIAGRAM_FILES) {
      const src = fs.readFileSync(path.join(COMPONENTS_DIR, file), 'utf8');
      if (/<text\b[^>]*fontSize=(?:(["'])(8|8\.5|9|9\.5)(px)?\1|\{\s*(8|8\.5|9|9\.5)\s*\})/i.test(src)) {
        offenders.push(file);
      }
    }
    assert.deepEqual(offenders, [], `Found microscopic <=9.5px SVG <text> fonts in: ${offenders.join(', ')}`);
  });

  it('ensures zero diagrams violate the Dark Telemetry Canvas Invariant with light page backgrounds', () => {
    const offenders = [];
    for (const file of DIAGRAM_FILES) {
      const src = fs.readFileSync(path.join(COMPONENTS_DIR, file), 'utf8');
      if (/background:\s*["'](#ffffff|#f8fafc|#f7fdf9|#f2f4f7|#f2f2f2)["']/i.test(src)) {
        offenders.push(file);
      }
    }
    assert.deepEqual(offenders, [], `Found light background inside dark telemetry diagram: ${offenders.join(', ')}`);
  });

  it('ensures src/css/diagrams.css preserves crisp SVG typography and dark-card light-mode contrast', () => {
    const css = fs.readFileSync(path.join(process.cwd(), 'src', 'css', 'diagrams.css'), 'utf8');
    assert.match(css, /text-rendering:\s*geometricPrecision/, 'diagrams.css must enable geometricPrecision text rendering');
    assert.doesNotMatch(css, /\[data-theme="light"\]\s*\.details-gray\s+h3\s*\{\s*color:\s*#475569/, 'details-gray h3 must remain legible on dark telemetry cards in light mode');
  });
});

describe('design-diagrams Skill Compliance Invariants', () => {
  it('ensures zero diagrams use plain CSS color keywords in SVG fill or stroke', () => {
    const offenders = [];
    for (const file of DIAGRAM_FILES) {
      const src = fs.readFileSync(path.join(COMPONENTS_DIR, file), 'utf8');
      if (/(?:fill|stroke)=["'](red|blue|green|yellow|orange|purple|gray|grey)["']/i.test(src)) {
        offenders.push(file);
      }
    }
    assert.deepEqual(offenders, [], `Found plain CSS color keywords in: ${offenders.join(', ')}`);
  });

  it('ensures every SVG diagram with markerEnd arrows includes moving/flowing arrow animation', () => {
    const offenders = [];
    for (const file of DIAGRAM_FILES) {
      const src = fs.readFileSync(path.join(COMPONENTS_DIR, file), 'utf8');
      if (!src.includes('markerEnd')) continue;
      const hasFlow =
        src.includes('interactive-diagram-flowing-path') ||
        src.includes('active-path-') ||
        src.includes('animateMotion') ||
        src.includes('strokeDashoffset') ||
        src.includes('keyframes');
      if (!hasFlow) offenders.push(file);
    }
    assert.deepEqual(offenders, [], `Found static markerEnd arrows without moving animation in: ${offenders.join(', ')}`);
  });

  it('enforces a single unified SVG arrowhead marker geometry (6x6, M 0 1.5 L 9 5 L 0 8.5 z) across all diagrams', () => {
    const offenders = [];
    for (const file of DIAGRAM_FILES) {
      const src = fs.readFileSync(path.join(COMPONENTS_DIR, file), 'utf8');
      const markers = src.match(/<marker\b[\s\S]*?<\/marker>/g) || [];
      for (const m of markers) {
        const hasCanonicalSize =
          m.includes('viewBox="0 0 10 10"') &&
          m.includes('markerWidth="6"') &&
          m.includes('markerHeight="6"') &&
          m.includes('d="M 0 1.5 L 9 5 L 0 8.5 z"');
        if (!hasCanonicalSize) {
          offenders.push(file);
          break;
        }
      }
    }
    assert.deepEqual(offenders, [], `Found non-standard arrow marker geometry in: ${offenders.join(', ')}`);
  });
});
