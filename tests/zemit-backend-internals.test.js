/**
 * Validation suite for the 8 backend-internals guides and interactive SVG diagrams
 * covering JSON/JSONB internals, non-deterministic ORDER BY pagination bugs,
 * SQL vs NoSQL access patterns, PostgreSQL RLS / MySQL tenant guard, EOD statement
 * pipeline dual-write redesign, Java bounded BlockingQueue backpressure, Kafka
 * multi-pod duplicate processing, and Kafka consumer poll() lifecycle configs.
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SIDEBARS = fs.readFileSync(path.join(ROOT, 'sidebars.ts'), 'utf8');

const ENTRIES = [
  {
    doc: 'docs/technical-knowledge/database/json-columns-mysql-postgresql-internals.md',
    sidebarId: 'technical-knowledge/database/json-columns-mysql-postgresql-internals',
    diagram: 'JsonColumnsStorageDiagram',
  },
  {
    doc: 'docs/technical-knowledge/database/non-deterministic-order-by-pagination-bugs.md',
    sidebarId: 'technical-knowledge/database/non-deterministic-order-by-pagination-bugs',
    diagram: 'NonDeterministicOrderByDiagram',
  },
  {
    doc: 'docs/technical-knowledge/database/sql-vs-nosql-access-patterns.md',
    sidebarId: 'technical-knowledge/database/sql-vs-nosql-access-patterns',
    diagram: 'SqlVsNosqlAccessPatternsDiagram',
  },
  {
    doc: 'docs/technical-knowledge/database/postgresql-row-level-security-multi-tenant.md',
    sidebarId: 'technical-knowledge/database/postgresql-row-level-security-multi-tenant',
    diagram: 'PostgresRlsMultiTenantDiagram',
  },
  {
    doc: 'docs/technical-knowledge/system-design/eod-statement-pipeline-dual-write-redesign.md',
    sidebarId: 'technical-knowledge/system-design/eod-statement-pipeline-dual-write-redesign',
    diagram: 'EodStatementPipelineDiagram',
  },
  {
    doc: 'docs/technical-knowledge/java/java-blocking-queue-backpressure.md',
    sidebarId: 'technical-knowledge/java/java-blocking-queue-backpressure',
    diagram: 'JavaBlockingQueueBackpressureDiagram',
  },
  {
    doc: 'docs/technical-knowledge/kafka/consumer/kafka-multi-pod-duplicate-processing.md',
    sidebarId: 'technical-knowledge/kafka/consumer/kafka-multi-pod-duplicate-processing',
    diagram: 'KafkaMultiPodDuplicateDiagram',
  },
  {
    doc: 'docs/technical-knowledge/kafka/consumer/kafka-consumer-poll-loop-configs.md',
    sidebarId: 'technical-knowledge/kafka/consumer/kafka-consumer-poll-loop-configs',
    diagram: 'KafkaConsumerPollLoopDiagram',
  },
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
    if (!inFence) {
      kept.push(line);
    }
  }
  return kept.join('\n');
}

function stripInlineCode(text) {
  return text.replace(/`[^`]*`/g, '');
}

let passed = 0;
let failed = 0;

function check(label, condition, detail) {
  if (condition) {
    passed++;
  } else {
    failed++;
    console.error(`FAIL: ${label}${detail ? ` — ${detail}` : ''}`);
  }
}

for (const entry of ENTRIES) {
  const docPath = path.join(ROOT, entry.doc);
  check(`Doc exists: ${entry.doc}`, fs.existsSync(docPath));
  if (!fs.existsSync(docPath)) continue;

  const content = fs.readFileSync(docPath, 'utf8');

  // Frontmatter
  const fmMatch = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  check(`Frontmatter present: ${entry.doc}`, Boolean(fmMatch));
  if (fmMatch) {
    const fm = fmMatch[1];
    check(`Frontmatter id: ${entry.doc}`, /^id:\s*\S+/m.test(fm));
    check(`Frontmatter title: ${entry.doc}`, /^title:\s*.+/m.test(fm));
    check(`Frontmatter description: ${entry.doc}`, /^description:\s*.+/m.test(fm));
    check(`Frontmatter tags: ${entry.doc}`, /^tags:\s*\[.+\]/m.test(fm));
  }

  // Sidebar registration
  check(
    `Sidebar registration: ${entry.sidebarId}`,
    SIDEBARS.includes(`'${entry.sidebarId}'`) || SIDEBARS.includes(`"${entry.sidebarId}"`)
  );

  // Playbook rubric
  check(
    `Interview Playbook heading: ${entry.doc}`,
    /##\s+.*Senior\/Staff Interview Playbook/.test(content)
  );
  const traps = content.match(/####\s+Trap\s+\d+:/g) || [];
  check(`At least 3 interviewer traps: ${entry.doc}`, traps.length >= 3, `found ${traps.length}`);
  const juniorAnswers = content.match(/\*\s+\*\*Junior\/Mid Answer:\*\*/g) || [];
  const principalRebuttals = content.match(/\*\s+\*\*Principal Rebuttal:\*\*/g) || [];
  check(
    `Junior/Mid + Principal pairs match traps: ${entry.doc}`,
    juniorAnswers.length >= 3 && principalRebuttals.length >= 3,
    `junior=${juniorAnswers.length}, principal=${principalRebuttals.length}`
  );
  check(
    `Mid-Level vs Principal cheat sheet table: ${entry.doc}`,
    /Mid-Level Candidate Says/.test(content) && /Principal Candidate Demonstrates/.test(content)
  );

  // Diagram import & descendant heading placement
  check(
    `Diagram import: ${entry.doc}`,
    content.includes(`import ${entry.diagram} from '@site/src/components/${entry.diagram}'`)
  );
  const tagIdx = content.indexOf(`<${entry.diagram}`);
  const firstH2Idx = content.search(/^##\s+/m);
  check(
    `Diagram placed under descendant H2/H3: ${entry.doc}`,
    tagIdx > -1 && firstH2Idx > -1 && tagIdx > firstH2Idx,
    `tagIdx=${tagIdx}, firstH2Idx=${firstH2Idx}`
  );

  // External link / promotional hygiene
  check(
    `Zero zemit.substack.com URLs: ${entry.doc}`,
    !/zemit(private)?\.substack\.com/i.test(content)
  );

  // MDX 3 & fence hygiene
  const fenceMatches = content.match(/^\s*```/gm) || [];
  check(`Balanced code fences: ${entry.doc}`, fenceMatches.length % 2 === 0, `count=${fenceMatches.length}`);
  check(`Zero HTML comments: ${entry.doc}`, !/<!--/.test(content));

  const proseOnly = stripInlineCode(stripCodeFences(content));
  const badLtDigit = proseOnly.match(/<\d/g);
  check(`Zero bare <digit in prose: ${entry.doc}`, !badLtDigit, badLtDigit ? badLtDigit.join(', ') : '');

  // Diagram TSX invariants
  const diagPath = path.join(ROOT, 'src/components', `${entry.diagram}.tsx`);
  check(`Diagram component exists: ${entry.diagram}`, fs.existsSync(diagPath));
  if (fs.existsSync(diagPath)) {
    const diagSrc = fs.readFileSync(diagPath, 'utf8');
    check(
      `Diagram uses interactive-diagram-container: ${entry.diagram}`,
      diagSrc.includes('className="interactive-diagram-container"')
    );
    check(
      `Diagram uses interactive-diagram-header: ${entry.diagram}`,
      diagSrc.includes('className="interactive-diagram-header"')
    );
    check(
      `Diagram uses moving arrows (.interactive-diagram-flowing-path): ${entry.diagram}`,
      diagSrc.includes('interactive-diagram-flowing-path')
    );
    check(
      `Diagram uses inline SVG icon & zero emoji in header: ${entry.diagram}`,
      (() => {
        const hdr = diagSrc.match(/className="interactive-diagram-header"[\s\S]{0,600}<\/div>/);
        if (!hdr) return false;
        return hdr[0].includes('<svg') && !/[\u{1F300}-\u{1FAFF}]/u.test(hdr[0]);
      })()
    );
  }
}

console.log(`zemit-backend-internals: ${passed} passed, ${failed} failed`);
if (failed > 0) {
  process.exit(1);
}
