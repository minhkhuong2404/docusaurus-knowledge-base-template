const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { getUndeclaredIdentifiers } = require('./helpers/transpileHelper');

describe('11 Core DDIA System Design Lessons Knowledge Base Suite', () => {
  const docPath = 'docs/technical-knowledge/system-design/ddia-11-system-design-lessons.md';
  const diagramPath = 'src/components/DdiaSystemDesignLessonsDiagram.tsx';
  const sidebarsPath = 'sidebars.ts';
  const introPath = 'docs/technical-knowledge/system-design/intro.md';

  it('ddia-11-system-design-lessons.md must exist on disk and have substantial Senior/Principal content', () => {
    assert.ok(fs.existsSync(docPath), `Doc file ${docPath} must exist`);
    const stats = fs.statSync(docPath);
    assert.ok(stats.size > 12000, `Doc file ${docPath} must be > 12KB (found ${stats.size} bytes)`);
  });

  it('sidebars.ts and system-design intro.md must register and link ddia-11-system-design-lessons', () => {
    const sidebarsContent = fs.readFileSync(sidebarsPath, 'utf8');
    assert.ok(
      sidebarsContent.includes('technical-knowledge/system-design/ddia-11-system-design-lessons'),
      'sidebars.ts must register technical-knowledge/system-design/ddia-11-system-design-lessons'
    );

    const introContent = fs.readFileSync(introPath, 'utf8');
    assert.ok(
      introContent.includes('/technical-knowledge/system-design/ddia-11-system-design-lessons'),
      'system-design/intro.md must link to /technical-knowledge/system-design/ddia-11-system-design-lessons'
    );
  });

  it('must contain all 11 DDIA lesson concepts, source YouTube link, and Senior Interview Playbook', () => {
    const content = fs.readFileSync(docPath, 'utf8');
    const requiredKeywords = [
      'https://www.youtube.com/watch?v=v3yiCJl77U8',
      'Designing Data-Intensive Applications',
      'Reliability',
      'Scalability',
      'Maintainability',
      'CrowdStrike',
      'LSM-Tree',
      'B-Tree',
      'Write-Ahead Log',
      'ACID',
      'Protobuf',
      'Avro',
      'ClickHouse',
      'Elasticsearch',
      'Senior/Staff Interview Playbook',
      'Principal Rebuttal'
    ];

    for (const keyword of requiredKeywords) {
      assert.ok(
        content.toLowerCase().includes(keyword.toLowerCase()),
        `Missing required keyword: "${keyword}" in ${docPath}`
      );
    }

    assert.ok(
      content.includes("import DdiaSystemDesignLessonsDiagram from '@site/src/components/DdiaSystemDesignLessonsDiagram';"),
      'Doc must import DdiaSystemDesignLessonsDiagram cleanly after frontmatter'
    );
  });

  it('must compile MDX with 0 undeclared runtime identifiers (AST safety)', () => {
    const content = fs.readFileSync(docPath, 'utf8');
    let cleaned = content.replace(/^---[\s\S]*?---/, '');
    cleaned = cleaned.replace(/^import\s+.*?;?\s*$/gm, '');
    cleaned = cleaned.replace(/```[\s\S]*?```/g, '');
    cleaned = cleaned.replace(/`[^`]+`/g, 'code');
    cleaned = cleaned.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
    cleaned = cleaned.replace(/\$\$[\s\S]*?\$\$/g, '');
    cleaned = cleaned.replace(/\$[^$]+\$/g, '');

    const matches = cleaned.match(/\{([a-zA-Z_$][a-zA-Z0-9_$]*)\}/g);
    assert.strictEqual(
      matches,
      null,
      `Found potential undeclared MDX expressions: ${matches ? matches.join(', ') : ''}`
    );
  });

  it('DdiaSystemDesignLessonsDiagram.tsx must compile cleanly with 0 undeclared identifiers and follow design invariants', () => {
    assert.ok(fs.existsSync(diagramPath), `${diagramPath} must exist`);
    const diagramContent = fs.readFileSync(diagramPath, 'utf8');

    const undeclared = getUndeclaredIdentifiers(diagramPath);
    assert.deepStrictEqual(
      undeclared,
      [],
      `${diagramPath} must have 0 undeclared identifiers. Found: ${undeclared.join(', ')}`
    );

    assert.ok(
      diagramContent.includes('className="interactive-diagram-container"'),
      'Diagram must use interactive-diagram-container wrapper'
    );
    assert.ok(
      diagramContent.includes('markerWidth="6"') && diagramContent.includes('markerHeight="6"'),
      'Diagram must use canonical 6x6 SVG arrow markers'
    );
  });
});
