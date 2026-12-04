const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = process.cwd();

describe('Most Visited Pages (Whole-Site Live Firestore Counter)', () => {
  it('enforces whole-site tracking & performance safeguards in pageViewsService and Root.tsx', () => {
    const svcSrc = fs.readFileSync(path.join(ROOT, 'src', 'services', 'pageViewsService.ts'), 'utf8');
    const rootSrc = fs.readFileSync(path.join(ROOT, 'src', 'theme', 'Root.tsx'), 'utf8');

    assert.match(svcSrc, /sessionStorage/, 'Must deduplicate views per browser session');
    assert.match(svcSrc, /requestIdleCallback/, 'Must schedule writes during browser idle time');
    assert.match(svcSrc, /limit\(/, 'Must bound Firestore reads with limit()');
    assert.match(svcSrc, /CACHE_TTL_MS/, 'Must cache fetched rankings in memory');
    assert.match(svcSrc, /isTrackableSitePath/, 'Must filter private/utility paths while tracking the whole site');
    assert.doesNotMatch(svcSrc, /onSnapshot\(/, 'Must use bounded one-shot getDocs instead of an open onSnapshot listener');
    assert.match(rootSrc, /recordLivePageView\(/, 'Root.tsx must track whole-site page views across docs and interactive apps');
  });

  it('implements Live-only /popular page with Podium, Topic Breakdown Chart, Unread filter, Diagram counts, and Homepage Trending Strip', () => {
    const pageSrc = fs.readFileSync(path.join(ROOT, 'src', 'pages', 'popular', 'index.tsx'), 'utf8');
    const widgetsSrc = fs.readFileSync(path.join(ROOT, 'src', 'components', 'LandingWidgets.tsx'), 'utf8');
    const homeSrc = fs.readFileSync(path.join(ROOT, 'src', 'pages', 'index.tsx'), 'utf8');
    const configSrc = fs.readFileSync(path.join(ROOT, 'docusaurus.config.ts'), 'utf8');
    const paletteSrc = fs.readFileSync(path.join(ROOT, 'src', 'components', 'CommandPalette.tsx'), 'utf8');

    assert.doesNotMatch(pageSrc, /popularPagesData\.json|GA4/, '/popular must not include GA4 sync option');
    assert.match(pageSrc, /podiumGrid/, '/popular must render Top 3 Spotlight Podium');
    assert.match(pageSrc, /stackedBar/, '/popular must render interactive pure-CSS Topic Breakdown Chart');
    assert.match(pageSrc, /unreadOnly/, '/popular must include Unread Only filter powered by UserProgressContext');
    assert.match(pageSrc, /import\(['"]\.\.\/\.\.\/data\/diagramAtlasData['"]\)/, '/popular must lazily load diagramAtlasData for diagram count badges');
    assert.match(pageSrc, /All Site Pages/, '/popular must provide whole-site scope toggle');
    assert.match(widgetsSrc, /export function TrendingSiteStrip/, 'LandingWidgets must export TrendingSiteStrip');
    assert.match(homeSrc, /<TrendingSiteStrip\s*\/>/, 'Homepage must render <TrendingSiteStrip />');
    assert.match(configSrc, /to:\s*['"]\/popular['"]/, 'docusaurus.config.ts navbar must link /popular');
    assert.match(paletteSrc, /href:\s*['"]\/popular['"]/, 'CommandPalette must index /popular');
  });
});
