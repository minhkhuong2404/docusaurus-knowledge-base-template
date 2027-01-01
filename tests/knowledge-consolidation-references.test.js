const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

function walkDocs(dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (full.includes('leetcode-companywise')) continue;
      walkDocs(full, acc);
    } else if (entry.name.endsWith('.md') || entry.name.endsWith('.mdx')) {
      acc.push(full);
    }
  }
  return acc;
}

function buildRouteMap() {
  const files = walkDocs('docs');
  const routeToFile = new Map();
  const idToFile = new Map();

  for (const f of files) {
    const txt = fs.readFileSync(f, 'utf8');
    const fmMatch = txt.match(/^---\n([\s\S]*?)\n---/);
    const fm = fmMatch ? fmMatch[1] : '';
    const idM = fm.match(/^id:\s*(.+)$/m);
    const slugM = fm.match(/^slug:\s*(.+)$/m);

    const rel = f.replace(/^docs\//, '');
    const relDir = path.dirname(rel);
    const baseNoExt = path.basename(rel, path.extname(rel));
    const id = idM ? idM[1].trim().replace(/^['"]|['"]$/g, '') : baseNoExt;
    const fullDocId = relDir === '.' ? id : `${relDir}/${id}`;
    idToFile.set(fullDocId, f);
    idToFile.set(rel.replace(/\.mdx?$/, ''), f);

    let route;
    if (slugM) {
      const slugVal = slugM[1].trim().replace(/^['"]|['"]$/g, '');
      route = slugVal.startsWith('/') ? slugVal : '/' + (relDir === '.' ? slugVal : `${relDir}/${slugVal}`);
    } else if ((id === 'index' || baseNoExt === 'index') && relDir !== '.') {
      route = `/${relDir}`;
    } else if (id === path.basename(relDir) && relDir !== '.') {
      route = `/${relDir}/`;
    } else {
      route = `/${fullDocId}`;
    }

    routeToFile.set(route, f);
  }

  return { files, routeToFile, idToFile };
}

describe('Knowledge Consolidation & Cross-Reference Integrity Suite', () => {
  it('removed duplicate company and fragmented Spring Boot tricky files should no longer exist on disk', () => {
    const removedFiles = [
      'docs/company/wiro-interview-questions.md',
      'docs/company/accenture-interview-questions-16pla.md',
      'docs/company/accenture-java-questions.md',
      'docs/company/deloitte-interview-questions-17pla.md',
      'docs/technical-knowledge/interview-questions/genz-career/spring-boot/spring-boot-tricky-interview-questions-2.md',
      'docs/technical-knowledge/interview-questions/genz-career/spring-boot/spring-boot-tricky-interview-questions-3.md',
      'docs/technical-knowledge/interview-questions/genz-career/spring-boot/spring-boot-tricky-interview-questions-4.md',
    ];

    for (const f of removedFiles) {
      assert.strictEqual(fs.existsSync(f), false, `Duplicate file should have been consolidated and removed: ${f}`);
    }

    const consolidatedGuides = [
      { path: 'docs/company/wipro-interview-questions.md', minBytes: 18000, mustContain: 'ICICI' },
      { path: 'docs/company/accenture-interview-questions.md', minBytes: 22000, mustContain: 'Part 3: Accenture Core Concurrency' },
      { path: 'docs/company/deloitte-interview-questions.md', minBytes: 20000, mustContain: 'Part 2: Deloitte 17 LPA+ Track' },
      { path: 'docs/technical-knowledge/interview-questions/genz-career/spring-boot/spring-boot-tricky-interview-questions.md', minBytes: 35000, mustContain: 'Part 4: Auto-Configuration' },
    ];

    for (const g of consolidatedGuides) {
      assert.ok(fs.existsSync(g.path), `Consolidated guide missing: ${g.path}`);
      const txt = fs.readFileSync(g.path, 'utf8');
      assert.ok(txt.length >= g.minBytes, `Consolidated guide ${g.path} unexpectedly small (${txt.length}B)`);
      assert.ok(txt.includes(g.mustContain), `Consolidated guide ${g.path} missing merged content marker: ${g.mustContain}`);
    }
  });

  it('paytm-mock-interview-questions.md deduplicates Spring Boot shared Q&A via reference to Cognizant & canonical Spring Boot guide', () => {
    const paytm = fs.readFileSync(
      'docs/technical-knowledge/interview-questions/genz-career/mock/paytm-mock-interview-questions.md',
      'utf8'
    );
    assert.ok(paytm.includes('cognizant-java-developer-interview-3-years'), 'Paytm mock must reference Cognizant guide');
    assert.ok(paytm.includes('/technical-knowledge/spring/spring-boot'), 'Paytm mock must reference canonical Spring Boot guide');
    assert.ok(paytm.includes('@ComponentScan'), 'Paytm mock must preserve its unique @ComponentScan question');
  });

  it('all doc IDs in sidebars.ts resolve to existing files on disk (no broken sidebar entries)', () => {
    const { idToFile } = buildRouteMap();
    const sidebars = fs.readFileSync('sidebars.ts', 'utf8');
    const docIds = [
      ...sidebars.matchAll(/['"]((?:technical-knowledge|books|company|non-technical-knowledge)\/[^'"]+)['"]/g),
    ]
      .map((m) => m[1])
      .filter((id) => !id.includes('leetcode-companywise'));

    assert.ok(docIds.length > 400, `Expected >400 sidebar doc IDs, got ${docIds.length}`);

    for (const id of docIds) {
      assert.ok(idToFile.has(id), `Broken sidebar reference in sidebars.ts: "${id}" does not map to any .md file`);
    }
  });

  it('every ## 🔗 Related Knowledge & Canonical Deep Dives section contains only valid internal doc routes and zero MDX-unsafe HTML comments', () => {
    const { files, routeToFile } = buildRouteMap();
    let crossRefDocCount = 0;
    let totalVerifiedLinks = 0;

    for (const f of files) {
      const txt = fs.readFileSync(f, 'utf8');
      assert.strictEqual(
        txt.includes('<!-- CROSS_REF_'),
        false,
        `MDX-3 incompatible CROSS_REF HTML comment found in ${f}`
      );

      const m = txt.match(/## 🔗 Related Knowledge & Canonical Deep Dives\s*([\s\S]*)$/);
      if (!m) continue;
      crossRefDocCount++;
      const links = [...m[1].matchAll(/\]\(([^)]+)\)/g)].map((x) => x[1]);
      assert.ok(links.length > 0, `Empty Related Knowledge section in ${f}`);
      for (const link of links) {
        assert.ok(routeToFile.has(link), `Broken cross-reference link in ${f}: ${link}`);
        totalVerifiedLinks++;
      }
    }

    assert.ok(crossRefDocCount >= 200, `Expected >=200 docs with cross-reference sections, got ${crossRefDocCount}`);
    assert.ok(totalVerifiedLinks >= 900, `Expected >=900 verified cross-reference links, got ${totalVerifiedLinks}`);
  });

  it('overlapping clusters maintain bidirectional cross-references', () => {
    const mustPair = [
      ['docs/technical-knowledge/system-design/api-design.md', '/technical-knowledge/api-design'],
      ['docs/technical-knowledge/api-design/intro.md', '/technical-knowledge/system-design/api-design'],
      ['docs/technical-knowledge/system-design/caching-strategies.md', '/technical-knowledge/redis/redis-eviction-policies'],
      ['docs/technical-knowledge/redis/redis-eviction-policies.md', '/technical-knowledge/system-design/caching-strategies'],
      ['docs/technical-knowledge/system-design/message-queues.md', '/technical-knowledge/kafka/core/kafka-vs-rabbitmq'],
      ['docs/technical-knowledge/kafka/core/kafka-vs-rabbitmq.md', '/technical-knowledge/system-design/message-queues'],
      ['docs/technical-knowledge/system-design/ddia-11-system-design-lessons.md', '/books/ddia'],
      ['docs/books/ddia/intro.md', '/technical-knowledge/system-design/ddia-11-system-design-lessons'],
      ['docs/technical-knowledge/low-level-design/oop/principles.md', '/technical-knowledge/solid'],
      ['docs/technical-knowledge/solid/intro.md', '/technical-knowledge/low-level-design/oop/principles'],
      ['docs/technical-knowledge/coding-interview-prep/binary-search/binary-search.md', '/technical-knowledge/dsa/week-9-binary-search'],
      ['docs/technical-knowledge/dsa/week-9-binary-search.md', '/technical-knowledge/coding-interview-prep/binary-search/'],
      ['docs/technical-knowledge/coding-interview-prep/union-find/union-find.md', '/technical-knowledge/dsa/week-18-disjoint-set-union'],
      ['docs/technical-knowledge/dsa/week-18-disjoint-set-union.md', '/technical-knowledge/coding-interview-prep/union-find/'],
    ];

    for (const [filePath, targetRoute] of mustPair) {
      const content = fs.readFileSync(filePath, 'utf8');
      assert.ok(content.includes(targetRoute), `Expected ${filePath} to reference ${targetRoute}`);
    }
  });
});
