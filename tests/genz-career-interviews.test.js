const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const STAGE_1_DOCS = [
  ['technical-knowledge/java/interviews/java-fundamentals-interview-questions', 'docs/technical-knowledge/java/interviews/java-fundamentals-interview-questions.md'],
  ['technical-knowledge/java/interviews/jdk-jre-jvm-interview-questions', 'docs/technical-knowledge/java/interviews/jdk-jre-jvm-interview-questions.md'],
  ['technical-knowledge/java/interviews/core-java-revision-practice', 'docs/technical-knowledge/java/interviews/core-java-revision-practice.md'],
  ['technical-knowledge/java/interviews/java-8-tricky-interview-questions', 'docs/technical-knowledge/java/interviews/java-8-tricky-interview-questions.md'],
  ['technical-knowledge/java/interviews/java-82-tricky-interview-questions', 'docs/technical-knowledge/java/interviews/java-82-tricky-interview-questions.md'],
  ['technical-knowledge/java/interviews/java-13-advanced-concepts-interview', 'docs/technical-knowledge/java/interviews/java-13-advanced-concepts-interview.md'],
  ['technical-knowledge/java/interviews/java-30-days-interview-plan', 'docs/technical-knowledge/java/interviews/java-30-days-interview-plan.md'],
  ['technical-knowledge/java/interviews/java-project-explanation-interview', 'docs/technical-knowledge/java/interviews/java-project-explanation-interview.md'],
  ['technical-knowledge/design-patterns/design-patterns-interview-questions', 'docs/technical-knowledge/design-patterns/design-patterns-interview-questions.md'],
  ['technical-knowledge/spring/spring-ioc-di-interview-questions', 'docs/technical-knowledge/spring/spring-ioc-di-interview-questions.md'],
  ['technical-knowledge/spring/spring-beans-interview-questions', 'docs/technical-knowledge/spring/spring-beans-interview-questions.md'],
  ['technical-knowledge/spring/spring-aop-proxies-interview-questions', 'docs/technical-knowledge/spring/spring-aop-proxies-interview-questions.md'],
  ['technical-knowledge/spring/spring-boot-top-40-scenarios-2-5-yrs', 'docs/technical-knowledge/spring/spring-boot-top-40-scenarios-2-5-yrs.md'],
  ['technical-knowledge/spring/spring-boot-top-40-scenarios-5-10-yrs', 'docs/technical-knowledge/spring/spring-boot-top-40-scenarios-5-10-yrs.md'],
  ['technical-knowledge/system-design/microservices-60-scenario-interview-questions', 'docs/technical-knowledge/system-design/microservices-60-scenario-interview-questions.md'],
  ['technical-knowledge/system-design/microservices-tricky-scenario-interview-questions', 'docs/technical-knowledge/system-design/microservices-tricky-scenario-interview-questions.md'],
  ['technical-knowledge/system-design/microservices-full-scenario-interview-questions', 'docs/technical-knowledge/system-design/microservices-full-scenario-interview-questions.md'],
  ['technical-knowledge/system-design/microservices-distributed-transactions-saga-interview', 'docs/technical-knowledge/system-design/microservices-distributed-transactions-saga-interview.md'],
  ['technical-knowledge/kafka/interview/kafka-scenario-based-interview-questions', 'docs/technical-knowledge/kafka/interview/kafka-scenario-based-interview-questions.md'],
];

const STAGE_2_NEW_COMPANIES = [
  ['company/bajaj-finserv-java-developer-interview-questions', 'docs/company/bajaj-finserv-interview-questions.md'],
  ['company/citi-java-developer-interview-questions', 'docs/company/citi-interview-questions.md'],
  ['company/exl-java-developer-interview-questions', 'docs/company/exl-interview-questions.md'],
  ['company/genpact-java-developer-interview-questions', 'docs/company/genpact-interview-questions.md'],
  ['company/mastercard-java-developer-interview-questions', 'docs/company/mastercard-interview-questions.md'],
  ['company/mphasis-java-developer-interview-questions', 'docs/company/mphasis-interview-questions.md'],
  ['company/photon-java-developer-interview-questions', 'docs/company/photon-interview-questions.md'],
  ['company/sopra-steria-java-developer-interview-questions', 'docs/company/sopra-steria-interview-questions.md'],
  ['company/ukg-java-developer-interview-questions', 'docs/company/ukg-interview-questions.md'],
];

const STAGE_3_SENIOR_MOCKS = [
  ['technical-knowledge/java/mock-interviews/senior-8-plus-years/senior-8-yrs-mock-interview', 'docs/technical-knowledge/java/mock-interviews/senior-8-plus-years/senior-8-yrs-mock-interview.md'],
  ['technical-knowledge/java/mock-interviews/senior-8-plus-years/senior-9-yrs-mock-interview-1', 'docs/technical-knowledge/java/mock-interviews/senior-8-plus-years/senior-9-yrs-mock-interview-1.md'],
  ['technical-knowledge/java/mock-interviews/senior-8-plus-years/senior-9-yrs-mock-interview-2', 'docs/technical-knowledge/java/mock-interviews/senior-8-plus-years/senior-9-yrs-mock-interview-2.md'],
  ['technical-knowledge/java/mock-interviews/senior-8-plus-years/senior-9-yrs-mock-interview-3-dont-miss', 'docs/technical-knowledge/java/mock-interviews/senior-8-plus-years/senior-9-yrs-mock-interview-3-dont-miss.md'],
  ['technical-knowledge/java/mock-interviews/senior-8-plus-years/senior-9-5-yrs-mock-interview', 'docs/technical-knowledge/java/mock-interviews/senior-8-plus-years/senior-9-5-yrs-mock-interview.md'],
  ['technical-knowledge/java/mock-interviews/senior-8-plus-years/senior-10-yrs-mock-interview-1', 'docs/technical-knowledge/java/mock-interviews/senior-8-plus-years/senior-10-yrs-mock-interview-1.md'],
  ['technical-knowledge/java/mock-interviews/senior-8-plus-years/senior-10-yrs-mock-interview-2-dont-miss', 'docs/technical-knowledge/java/mock-interviews/senior-8-plus-years/senior-10-yrs-mock-interview-2-dont-miss.md'],
  ['technical-knowledge/java/mock-interviews/senior-8-plus-years/senior-10-yrs-lead-developer-interview', 'docs/technical-knowledge/java/mock-interviews/senior-8-plus-years/senior-10-yrs-lead-developer-interview.md'],
  ['technical-knowledge/java/mock-interviews/senior-8-plus-years/senior-10-yrs-best-skills-marathon', 'docs/technical-knowledge/java/mock-interviews/senior-8-plus-years/senior-10-yrs-best-skills-marathon.md'],
  ['technical-knowledge/java/mock-interviews/senior-8-plus-years/senior-11-yrs-mock-interview-1', 'docs/technical-knowledge/java/mock-interviews/senior-8-plus-years/senior-11-yrs-mock-interview-1.md'],
  ['technical-knowledge/java/mock-interviews/senior-8-plus-years/senior-11-yrs-mock-interview-2', 'docs/technical-knowledge/java/mock-interviews/senior-8-plus-years/senior-11-yrs-mock-interview-2.md'],
  ['technical-knowledge/java/mock-interviews/senior-8-plus-years/senior-11-5-yrs-mock-interview', 'docs/technical-knowledge/java/mock-interviews/senior-8-plus-years/senior-11-5-yrs-mock-interview.md'],
  ['technical-knowledge/java/mock-interviews/senior-8-plus-years/senior-13-yrs-mock-interview', 'docs/technical-knowledge/java/mock-interviews/senior-8-plus-years/senior-13-yrs-mock-interview.md'],
  ['technical-knowledge/java/mock-interviews/senior-8-plus-years/senior-15-yrs-tricky-spring-boot', 'docs/technical-knowledge/java/mock-interviews/senior-8-plus-years/senior-15-yrs-tricky-spring-boot.md'],
  ['technical-knowledge/java/mock-interviews/senior-8-plus-years/senior-18-yrs-architect-interview', 'docs/technical-knowledge/java/mock-interviews/senior-8-plus-years/senior-18-yrs-architect-interview.md'],
];

const STAGE_4_VOLUMES = [
  ['technical-knowledge/java/mock-interviews/fresher-1-2-years/fresher-1-2-yrs-vol-1', 'docs/technical-knowledge/java/mock-interviews/fresher-1-2-years/fresher-1-2-yrs-vol-1.md'],
  ['technical-knowledge/java/mock-interviews/fresher-1-2-years/fresher-1-2-yrs-vol-2', 'docs/technical-knowledge/java/mock-interviews/fresher-1-2-years/fresher-1-2-yrs-vol-2.md'],
  ['technical-knowledge/java/mock-interviews/fresher-1-2-years/fresher-1-2-yrs-vol-3', 'docs/technical-knowledge/java/mock-interviews/fresher-1-2-years/fresher-1-2-yrs-vol-3.md'],
  ['technical-knowledge/java/mock-interviews/mid-level-3-years/mid-level-3-yrs-vol-1', 'docs/technical-knowledge/java/mock-interviews/mid-level-3-years/mid-level-3-yrs-vol-1.md'],
  ['technical-knowledge/java/mock-interviews/mid-level-3-years/mid-level-3-yrs-vol-2', 'docs/technical-knowledge/java/mock-interviews/mid-level-3-years/mid-level-3-yrs-vol-2.md'],
  ['technical-knowledge/java/mock-interviews/mid-level-3-years/mid-level-3-yrs-vol-3', 'docs/technical-knowledge/java/mock-interviews/mid-level-3-years/mid-level-3-yrs-vol-3.md'],
  ['technical-knowledge/java/mock-interviews/mid-level-3-years/mid-level-3-yrs-vol-4', 'docs/technical-knowledge/java/mock-interviews/mid-level-3-years/mid-level-3-yrs-vol-4.md'],
  ['technical-knowledge/java/mock-interviews/mid-level-3-years/mid-level-3-yrs-vol-5', 'docs/technical-knowledge/java/mock-interviews/mid-level-3-years/mid-level-3-yrs-vol-5.md'],
  ['technical-knowledge/java/mock-interviews/mid-level-3-years/mid-level-3-yrs-vol-6', 'docs/technical-knowledge/java/mock-interviews/mid-level-3-years/mid-level-3-yrs-vol-6.md'],
  ['technical-knowledge/java/mock-interviews/mid-senior-4-years/mid-senior-4-yrs-vol-1', 'docs/technical-knowledge/java/mock-interviews/mid-senior-4-years/mid-senior-4-yrs-vol-1.md'],
  ['technical-knowledge/java/mock-interviews/mid-senior-4-years/mid-senior-4-yrs-vol-2', 'docs/technical-knowledge/java/mock-interviews/mid-senior-4-years/mid-senior-4-yrs-vol-2.md'],
  ['technical-knowledge/java/mock-interviews/mid-senior-4-years/mid-senior-4-yrs-vol-3', 'docs/technical-knowledge/java/mock-interviews/mid-senior-4-years/mid-senior-4-yrs-vol-3.md'],
  ['technical-knowledge/java/mock-interviews/mid-senior-4-years/mid-senior-4-yrs-vol-4', 'docs/technical-knowledge/java/mock-interviews/mid-senior-4-years/mid-senior-4-yrs-vol-4.md'],
  ['technical-knowledge/java/mock-interviews/senior-5-7-years/senior-5-7-yrs-vol-1', 'docs/technical-knowledge/java/mock-interviews/senior-5-7-years/senior-5-7-yrs-vol-1.md'],
  ['technical-knowledge/java/mock-interviews/senior-5-7-years/senior-5-7-yrs-vol-2', 'docs/technical-knowledge/java/mock-interviews/senior-5-7-years/senior-5-7-yrs-vol-2.md'],
  ['technical-knowledge/java/mock-interviews/senior-5-7-years/senior-5-7-yrs-vol-3', 'docs/technical-knowledge/java/mock-interviews/senior-5-7-years/senior-5-7-yrs-vol-3.md'],
  ['technical-knowledge/java/mock-interviews/senior-5-7-years/senior-5-7-yrs-vol-4', 'docs/technical-knowledge/java/mock-interviews/senior-5-7-years/senior-5-7-yrs-vol-4.md'],
];

const ALL_NEW_DOCS = [
  ...STAGE_1_DOCS,
  ...STAGE_2_NEW_COMPANIES,
  ...STAGE_3_SENIOR_MOCKS,
  ...STAGE_4_VOLUMES,
];

describe('GenZ Career YouTube Interview Ingestion Integrity Suite (60 New Pages)', () => {
  const sidebars = fs.readFileSync('sidebars.ts', 'utf8');

  it('contains all 60 new interview pages across Stages 1-4', () => {
    assert.equal(ALL_NEW_DOCS.length, 60);
    for (const [, filePath] of ALL_NEW_DOCS) {
      assert.ok(fs.existsSync(filePath), `Missing generated interview doc: ${filePath}`);
    }
  });

  it('registers every new doc ID in sidebars.ts', () => {
    for (const [docId] of ALL_NEW_DOCS) {
      assert.ok(sidebars.includes(`'${docId}'`), `Doc ID not registered in sidebars.ts: ${docId}`);
    }
  });

  it('validates frontmatter, zero YouTube source links, Playbook traps, cheat sheet, balanced fences, and zero HTML comments', () => {
    for (const [docId, filePath] of ALL_NEW_DOCS) {
      const content = fs.readFileSync(filePath, 'utf8');
      const fmMatch = content.match(/^---\n([\s\S]*?)\n---/);
      assert.ok(fmMatch, `Missing YAML frontmatter in ${filePath}`);
      const fm = fmMatch[1];
      const expectedShortId = docId.split('/').pop();
      assert.ok(new RegExp(`^id:\\s*${expectedShortId}\\s*$`, 'm').test(fm), `Frontmatter id mismatch in ${filePath} (expected ${expectedShortId})`);
      assert.ok(/^title:\s*.+$/m.test(fm), `Missing title in ${filePath}`);
      assert.ok(/^description:\s*.+$/m.test(fm), `Missing description in ${filePath}`);
      assert.ok(/^tags:/m.test(fm), `Missing tags in ${filePath}`);

      assert.equal(/youtube\.com|youtu\.be/i.test(content), false, `Unexpected YouTube source link found in ${filePath}`);
      assert.ok(content.includes('Senior/Staff Interview Playbook'), `Missing Senior/Staff Interview Playbook in ${filePath}`);

      const trapCount = (content.match(/^#### Trap \d+/gm) || []).length;
      assert.ok(trapCount >= 3, `Expected >=3 #### Trap entries in ${filePath}, got ${trapCount}`);
      assert.ok(/Mid-Level Candidate Says/i.test(content), `Missing Mid-Level vs Principal cheat sheet table in ${filePath}`);

      assert.equal(content.includes('<!--'), false, `MDX-unsafe HTML comment found in ${filePath}`);
      const fenceCount = (content.match(/```/g) || []).length;
      assert.equal(fenceCount % 2, 0, `Unbalanced code fences (${fenceCount}) in ${filePath}`);

      // Guard against MDX 3 JSX parse failures from bare <digit tokens in prose (e.g. "<1 ms", "<2%")
      const lines = content.split('\n');
      let inFence = false;
      let inMath = false;
      let inFrontmatter = false;
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        const trimmed = line.trim();
        if (i === 0 && trimmed === '---') {
          inFrontmatter = true;
          continue;
        }
        if (inFrontmatter) {
          if (trimmed === '---') inFrontmatter = false;
          continue;
        }
        if (/^\s*```/.test(line)) {
          inFence = !inFence;
          continue;
        }
        if (inFence) continue;
        if (trimmed === '$$') {
          inMath = !inMath;
          continue;
        }
        if (inMath) continue;
        const stripped = line
          .replace(/`[^`]*`/g, '')
          .replace(/\$\$[^$]*\$\$/g, '')
          .replace(/(?<!\\)\$[^$]+(?<!\\)\$/g, '');
        assert.equal(
          /<\d/.test(stripped),
          false,
          `Unescaped <digit MDX hazard in ${filePath}:${i + 1}: ${line.trim()}`
        );
      }
    }
  });
});
