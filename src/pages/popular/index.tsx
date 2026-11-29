import React, { useEffect, useMemo, useState } from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import { fetchLivePopularPages, LivePageViewEntry, normalizeTrackPath } from '../../services/pageViewsService';
import { useUserProgress } from '../../context/UserProgressContext';
import styles from './popular.module.css';

type LiveSort = 'allTime' | 'today';
type SiteScope = 'all' | 'docs' | 'apps';

const CHART_PALETTE = [
  '#10b981',
  '#38bdf8',
  '#a78bfa',
  '#f59e0b',
  '#f472b6',
  '#2dd4bf',
  '#f97316',
  '#6366f1',
];

function isInteractiveAppPath(pagePath: string, category: string): boolean {
  if (category === 'Interactive Apps' || category === 'Home') return true;
  const p = pagePath.toLowerCase();
  return (
    p === '/' ||
    p.startsWith('/arcade') ||
    p.startsWith('/mock-interview') ||
    p.startsWith('/diagrams') ||
    p.startsWith('/hub') ||
    p.startsWith('/tech-english') ||
    p.startsWith('/leaderboard')
  );
}

export default function PopularPages(): React.ReactNode {
  const { isPageRead } = useUserProgress();

  const [liveSort, setLiveSort] = useState<LiveSort>('allTime');
  const [scope, setScope] = useState<SiteScope>('all');
  const [unreadOnly, setUnreadOnly] = useState<boolean>(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [search, setSearch] = useState<string>('');
  const [liveEntries, setLiveEntries] = useState<LivePageViewEntry[]>([]);
  const [liveLoading, setLiveLoading] = useState<boolean>(true);
  const [diagramCountByPath, setDiagramCountByPath] = useState<Record<string, number>>({});

  const loadLive = (force = false) => {
    setLiveLoading(true);
    fetchLivePopularPages(50, force)
      .then((items) => setLiveEntries(items))
      .finally(() => setLiveLoading(false));
  };

  useEffect(() => {
    loadLive(false);
  }, []);

  // Dynamically load diagram atlas metadata after mount so initial paint stays tiny
  useEffect(() => {
    let active = true;
    import('../../data/diagramAtlasData')
      .then((mod) => {
        if (!active) return;
        const map: Record<string, number> = {};
        for (const item of mod.DIAGRAM_ATLAS_ENTRIES) {
          const norm = normalizeTrackPath(item.docPath);
          map[norm] = (map[norm] || 0) + 1;
        }
        setDiagramCountByPath(map);
      })
      .catch(() => {
        // Non-critical enrichment
      });
    return () => {
      active = false;
    };
  }, []);

  // Normalize rows for rendering
  const rawRows = useMemo(() => {
    const sorted = [...liveEntries].sort((a, b) =>
      liveSort === 'today' ? b.todayViews - a.todayViews || b.views - a.views : b.views - a.views
    );
    return sorted
      .filter((item) => (liveSort === 'today' ? item.todayViews > 0 : item.views > 0))
      .map((item) => {
        const norm = normalizeTrackPath(item.path);
        const trendBadge =
          item.todayViews >= 5 ? '🔥 Surging Today' : item.todayViews > 0 ? '↑ Active Today' : '';
        return {
          path: item.path,
          normPath: norm,
          title: item.title,
          category: item.category,
          primaryViews: liveSort === 'today' ? item.todayViews : item.views,
          secondaryLabel: liveSort === 'today' ? 'All-Time' : 'Today',
          secondaryValue: (liveSort === 'today' ? item.views : item.todayViews).toLocaleString(),
          trendBadge,
          isApp: isInteractiveAppPath(item.path, item.category),
        };
      });
  }, [liveEntries, liveSort]);

  // Apply Whole-Site Scope filter first so breakdown chart & categories reflect chosen scope
  const scopedRows = useMemo(() => {
    if (scope === 'docs') return rawRows.filter((r) => !r.isApp);
    if (scope === 'apps') return rawRows.filter((r) => r.isApp);
    return rawRows;
  }, [rawRows, scope]);

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const r of scopedRows) {
      counts.set(r.category, (counts.get(r.category) || 0) + 1);
    }
    const sorted = Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([name, count]) => ({ name, count }));
    return [{ name: 'All', count: scopedRows.length }, ...sorted];
  }, [scopedRows]);

  // Pure-CSS stacked traffic breakdown by category
  const topicBreakdown = useMemo(() => {
    const sums = new Map<string, number>();
    let grandTotal = 0;
    for (const r of scopedRows) {
      sums.set(r.category, (sums.get(r.category) || 0) + r.primaryViews);
      grandTotal += r.primaryViews;
    }
    if (grandTotal <= 0) return [];
    return Array.from(sums.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([name, views], idx) => ({
        name,
        views,
        percent: Math.max(1, Math.round((views / grandTotal) * 100)),
        color: CHART_PALETTE[idx % CHART_PALETTE.length],
      }));
  }, [scopedRows]);

  useEffect(() => {
    setSelectedCategory('All');
  }, [liveSort, scope]);

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return scopedRows.filter((row) => {
      if (selectedCategory !== 'All' && row.category !== selectedCategory) return false;
      if (unreadOnly && isPageRead(row.path)) return false;
      if (!q) return true;
      return (
        row.title.toLowerCase().includes(q) ||
        row.path.toLowerCase().includes(q) ||
        row.category.toLowerCase().includes(q)
      );
    });
  }, [scopedRows, selectedCategory, unreadOnly, search, isPageRead]);

  const totalViews = useMemo(
    () => filteredRows.reduce((sum, r) => sum + r.primaryViews, 0),
    [filteredRows]
  );

  const topCategory = topicBreakdown[0]?.name || '—';
  const maxViews = filteredRows[0]?.primaryViews || 1;
  const showPodium = filteredRows.length >= 3 && !search.trim();
  const podiumRows = showPodium ? filteredRows.slice(0, 3) : [];
  const listRows = showPodium ? filteredRows.slice(3) : filteredRows;
  const listStartRank = showPodium ? 4 : 1;

  return (
    <Layout
      title="Most Visited Pages"
      description="Live whole-site traffic summary across engineering guides, interactive diagrams, Arcade, and interview tools."
    >
      <main className={styles.page}>
        <header className={styles.hero}>
          <div className={styles.eyebrow}>
            <span className={styles.liveDot} />
            Live Whole-Site Traffic
          </div>
          <h1 className={styles.title}>Most Visited Pages</h1>
          <p className={styles.subtitle}>
            Discover what engineers visit most across the entire platform — docs, interactive diagrams, Arcade, Mock Interview Studio, and Career Hub.
          </p>
        </header>

        {/* KPI Strip */}
        <section className={styles.kpiGrid} aria-label="Analytics summary">
          <div className={styles.kpiCard}>
            <div className={styles.kpiLabel}>Total Views (Shown)</div>
            <div className={styles.kpiValue}>{totalViews.toLocaleString()}</div>
          </div>
          <div className={styles.kpiCard}>
            <div className={styles.kpiLabel}>Ranked Pages</div>
            <div className={styles.kpiValue}>{filteredRows.length}</div>
          </div>
          <div className={styles.kpiCard}>
            <div className={styles.kpiLabel}>Top Domain</div>
            <div className={styles.kpiValue} style={{ fontSize: '1.15rem' }}>
              {topCategory}
            </div>
          </div>
          <div className={styles.kpiCard}>
            <div className={styles.kpiLabel}>Counter Scope</div>
            <div className={styles.kpiValue} style={{ fontSize: '1.08rem' }}>
              Whole Site · Live
            </div>
          </div>
        </section>

        {/* Pure-CSS Interactive Topic Traffic Breakdown Chart */}
        {topicBreakdown.length > 0 && (
          <section className={styles.breakdownCard} aria-label="Traffic breakdown by topic">
            <div className={styles.breakdownHeader}>
              <h2 className={styles.breakdownTitle}>Traffic Share by Domain</h2>
              <span className={styles.breakdownHint}>Click any domain to filter</span>
            </div>
            <div className={styles.stackedBar} role="img" aria-label="Domain traffic distribution bar">
              {topicBreakdown.map((seg) => (
                <button
                  key={seg.name}
                  type="button"
                  title={`${seg.name}: ${seg.percent}% (${seg.views.toLocaleString()} views)`}
                  onClick={() => setSelectedCategory(selectedCategory === seg.name ? 'All' : seg.name)}
                  className={styles.stackedSeg}
                  style={{
                    width: `${seg.percent}%`,
                    background: seg.color,
                    opacity: selectedCategory === 'All' || selectedCategory === seg.name ? 1 : 0.35,
                  }}
                />
              ))}
            </div>
            <div className={styles.legendRow}>
              {topicBreakdown.map((seg) => (
                <button
                  key={seg.name}
                  type="button"
                  onClick={() => setSelectedCategory(selectedCategory === seg.name ? 'All' : seg.name)}
                  className={styles.legendItem}
                  style={{
                    fontWeight: selectedCategory === seg.name ? 800 : 600,
                  }}
                >
                  <span className={styles.legendDot} style={{ background: seg.color }} />
                  <span>{seg.name}</span>
                  <span style={{ opacity: 0.7 }}>{seg.percent}%</span>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Controls */}
        <section className={styles.controls}>
          <div className={styles.controlRow}>
            <div className={styles.pillGroup}>
              <button
                type="button"
                onClick={() => setLiveSort('allTime')}
                className={`${styles.pill} ${liveSort === 'allTime' ? styles.pillActive : ''}`}
              >
                Most Visited (All-Time)
              </button>
              <button
                type="button"
                onClick={() => setLiveSort('today')}
                className={`${styles.pill} ${liveSort === 'today' ? styles.pillActive : ''}`}
              >
                Trending Today
              </button>
              <button
                type="button"
                onClick={() => loadLive(true)}
                className={styles.pill}
                disabled={liveLoading}
              >
                {liveLoading ? 'Refreshing...' : '↻ Refresh'}
              </button>
            </div>

            {/* Whole-Site Scope + Unread Only Toggle */}
            <div className={styles.pillGroup}>
              {[
                { id: 'all' as const, label: 'All Site Pages' },
                { id: 'docs' as const, label: 'Docs & Guides' },
                { id: 'apps' as const, label: 'Interactive Apps' },
              ].map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setScope(s.id)}
                  className={`${styles.pill} ${scope === s.id ? styles.pillActive : ''}`}
                >
                  {s.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setUnreadOnly((v) => !v)}
                className={`${styles.pill} ${unreadOnly ? styles.pillActive : ''}`}
              >
                {unreadOnly ? '✓ Unread Only' : 'Unread Only'}
              </button>
            </div>

            <input
              type="search"
              className={styles.searchInput}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter pages by title or path..."
              aria-label="Filter popular pages"
            />
          </div>

          {categories.length > 1 && (
            <div className={styles.pillGroup}>
              {categories.map((cat) => (
                <button
                  key={cat.name}
                  type="button"
                  onClick={() => setSelectedCategory(cat.name)}
                  className={`${styles.pill} ${selectedCategory === cat.name ? styles.pillActive : ''}`}
                >
                  {cat.name} ({cat.count})
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Main Content */}
        {liveLoading && filteredRows.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem 1rem', color: '#94a3b8' }}>
            Loading live pageview rankings...
          </div>
        ) : filteredRows.length === 0 ? (
          <section className={styles.emptyCard}>
            <h2 className={styles.emptyTitle}>
              {liveEntries.length === 0
                ? 'Live Counter Active Across the Whole Site!'
                : 'No matching pages found'}
            </h2>
            <p className={styles.emptyText}>
              {liveEntries.length === 0
                ? 'As visitors explore Docs, Arcade, Diagram Atlas, Mock Interview Studio, and Career Hub, deduplicated views are automatically tallied in Firestore during browser idle time and appear here in real time.'
                : 'Try clearing your search query, toggling off Unread Only, or selecting a different category.'}
            </p>
            <Link to="/docs" className={styles.switchBtn} style={{ display: 'inline-block', textDecoration: 'none' }}>
              Explore Documentation →
            </Link>
          </section>
        ) : (
          <>
            {/* Top 3 Spotlight Podium */}
            {showPodium && (
              <section className={styles.podiumGrid} aria-label="Top 3 most visited pages">
                {podiumRows.map((row, idx) => {
                  const rank = idx + 1;
                  const read = isPageRead(row.path);
                  const diagCount = diagramCountByPath[row.normPath] || 0;
                  const podiumClass =
                    rank === 1 ? styles.podiumCard1 : rank === 2 ? styles.podiumCard2 : styles.podiumCard3;
                  const rankClass =
                    rank === 1 ? styles.rank1 : rank === 2 ? styles.rank2 : styles.rank3;

                  return (
                    <Link key={row.path} to={row.path} className={`${styles.podiumCard} ${podiumClass}`}>
                      <div className={styles.podiumTop}>
                        <div className={`${styles.rankBadge} ${rankClass}`}>#{rank}</div>
                        <div style={{ textAlign: 'right' }}>
                          <div className={styles.podiumViews}>{row.primaryViews.toLocaleString()}</div>
                          <div className={styles.metricSub}>
                            {liveSort === 'today' ? 'Views Today' : 'Views'}
                          </div>
                        </div>
                      </div>

                      <div className={styles.podiumTitle}>{row.title}</div>

                      <div className={styles.badgeRow}>
                        <span className={styles.catChip}>{row.category}</span>
                        {row.trendBadge && <span className={styles.trendChip}>{row.trendBadge}</span>}
                        {diagCount > 0 && (
                          <span className={styles.diagChip}>
                            {diagCount} {diagCount === 1 ? 'Diagram' : 'Diagrams'}
                          </span>
                        )}
                        {read && <span className={styles.readChip}>✓ Read</span>}
                      </div>

                      <div className={styles.podiumFooter}>
                        <span>{`${row.secondaryValue} ${row.secondaryLabel}`}</span>
                        <span>Open →</span>
                      </div>
                    </Link>
                  );
                })}
              </section>
            )}

            {/* Ranked List (#4+ or full filtered list) */}
            <section className={styles.list} aria-label="Ranked most visited pages">
              {listRows.map((row, index) => {
                const rank = listStartRank + index;
                const pct = Math.max(4, Math.round((row.primaryViews / maxViews) * 100));
                const read = isPageRead(row.path);
                const diagCount = diagramCountByPath[row.normPath] || 0;
                const rankClass =
                  rank === 1 ? styles.rank1 : rank === 2 ? styles.rank2 : rank === 3 ? styles.rank3 : '';

                return (
                  <Link key={row.path} to={row.path} className={styles.rowCard}>
                    <div className={`${styles.rankBadge} ${rankClass}`}>#{rank}</div>

                    <div className={styles.infoCol}>
                      <div className={styles.rowTitleLine}>
                        <span className={styles.rowTitle}>{row.title}</span>
                        <span className={styles.catChip}>{row.category}</span>
                        {row.trendBadge && <span className={styles.trendChip}>{row.trendBadge}</span>}
                        {diagCount > 0 && (
                          <span className={styles.diagChip}>
                            {diagCount} {diagCount === 1 ? 'Diagram' : 'Diagrams'}
                          </span>
                        )}
                        {read && <span className={styles.readChip}>✓ Read</span>}
                      </div>
                      <div className={styles.rowPath}>{row.path}</div>
                      <div className={styles.barTrack}>
                        <div className={styles.barFill} style={{ width: `${pct}%` }} />
                      </div>
                    </div>

                    <div className={styles.metricsCol}>
                      <div className={styles.metricItem}>
                        <div className={styles.metricVal}>{row.primaryViews.toLocaleString()}</div>
                        <div className={styles.metricSub}>
                          {liveSort === 'today' ? 'Today' : 'Views'}
                        </div>
                      </div>
                      <div className={styles.metricItem}>
                        <div className={styles.metricVal} style={{ fontSize: '0.95rem', opacity: 0.9 }}>
                          {row.secondaryValue}
                        </div>
                        <div className={styles.metricSub}>{row.secondaryLabel}</div>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </section>
          </>
        )}
      </main>
    </Layout>
  );
}
