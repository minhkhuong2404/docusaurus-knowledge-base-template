const { describe, it } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const {
  transpileCode,
  getUndeclaredIdentifiers,
  validateJsxEntities,
} = require('./helpers/transpileHelper');

describe('InteractiveLab Batch 1: AI, LLM & RL Foundations Suite', () => {
  const specs = [
    {
      name: 'AI & ML Fundamentals',
      docPath: 'docs/technical-knowledge/ai-agents/ai-ml-fundamentals.md',
      docId: 'technical-knowledge/ai-agents/ai-ml-fundamentals',
      linkSlug: 'ai-ml-fundamentals',
      componentPath: 'src/components/AiMlFundamentalsDiagram.tsx',
      diagramTag: '<AiMlFundamentalsDiagram',
      requiredTerms: [
        'Gradient Descent',
        'Overfitting',
        'Precision',
        'Recall',
        'Diffusion',
        'Myth vs. Reality',
        'Senior/Staff Interview Playbook',
      ],
    },
    {
      name: 'LLM Internals & Serving',
      docPath: 'docs/technical-knowledge/ai-agents/llm-internals-deep-dive.md',
      docId: 'technical-knowledge/ai-agents/llm-internals-deep-dive',
      linkSlug: 'llm-internals-deep-dive',
      componentPath: 'src/components/LlmTransformerInternalsDiagram.tsx',
      diagramTag: '<LlmTransformerInternalsDiagram',
      requiredTerms: [
        'RoPE',
        'Residual Stream',
        'Mixture of Experts',
        'LoRA',
        'KV Cache',
        'Speculative Decoding',
        'Quantization',
        'Senior/Staff Interview Playbook',
      ],
    },
    {
      name: 'Reinforcement Learning Fundamentals',
      docPath: 'docs/technical-knowledge/ai-agents/reinforcement-learning-fundamentals.md',
      docId: 'technical-knowledge/ai-agents/reinforcement-learning-fundamentals',
      linkSlug: 'reinforcement-learning-fundamentals',
      componentPath: 'src/components/ReinforcementLearningLoopDiagram.tsx',
      diagramTag: '<ReinforcementLearningLoopDiagram',
      requiredTerms: [
        'Multi-Armed Bandits',
        'Markov Decision Processes',
        'Bellman',
        'SARSA',
        'Q-Learning',
        'Potential-Based Reward Shaping',
        'Deadly Triad',
        'PPO',
        'Myth vs. Reality',
        'Senior/Staff Interview Playbook',
      ],
    },
  ];

  const sidebarContent = fs.readFileSync('sidebars.ts', 'utf8');
  const overviewContent = fs.readFileSync('docs/technical-knowledge/ai-agents/overview.md', 'utf8');

  for (const item of specs) {
    it(`${item.name}: doc exists, has >= 300 lines, covers required concepts, and embeds diagram`, () => {
      assert.ok(fs.existsSync(item.docPath), `${item.docPath} must exist`);
      const content = fs.readFileSync(item.docPath, 'utf8');
      const lineCount = content.split('\n').length;
      assert.ok(lineCount >= 300, `${item.docPath} must have >= 300 lines, got ${lineCount}`);
      assert.ok(content.includes(item.diagramTag), `${item.docPath} must embed ${item.diagramTag}`);

      for (const term of item.requiredTerms) {
        assert.ok(
          content.toLowerCase().includes(term.toLowerCase()),
          `${item.docPath} must cover "${term}"`
        );
      }
    });

    it(`${item.name}: registered in sidebars.ts and cross-linked from overview.md`, () => {
      assert.ok(
        sidebarContent.includes(`'${item.docId}'`),
        `sidebars.ts must register '${item.docId}'`
      );
      assert.ok(
        overviewContent.includes(item.linkSlug),
        `overview.md must cross-link ${item.linkSlug}`
      );
    });

    it(`${item.name}: diagram component transpiles cleanly with zero undeclared identifiers or JSX entity errors`, () => {
      assert.ok(fs.existsSync(item.componentPath), `${item.componentPath} must exist`);
      const transpiled = transpileCode(item.componentPath);
      assert.ok(transpiled && transpiled.length > 50, `${item.componentPath} transpilation failed`);

      const undeclared = getUndeclaredIdentifiers(item.componentPath);
      assert.deepStrictEqual(
        undeclared,
        [],
        `${item.componentPath} has undeclared identifiers: ${undeclared.join(', ')}`
      );

      const jsxErrors = validateJsxEntities(item.componentPath);
      assert.deepStrictEqual(
        jsxErrors,
        [],
        `${item.componentPath} has JSX entity errors: ${JSON.stringify(jsxErrors)}`
      );
    });
  }
});
