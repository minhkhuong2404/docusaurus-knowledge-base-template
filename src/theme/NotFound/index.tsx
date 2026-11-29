import React from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import { triggerCommandPalette } from '@site/src/components/CommandPalette';

const RECOVERY_LINKS = [
  { title: 'Most Visited Pages', desc: 'See what engineers are reading right now', href: '/popular' },
  { title: 'Interactive Diagram Atlas', desc: 'Browse 765+ animated architecture SVGs', href: '/diagrams' },
  { title: 'Engineering Arcade', desc: 'Play 5 interactive systems & SQL games', href: '/arcade' },
  { title: 'System Design Guide', desc: 'Distributed systems, caching, CAP & scaling', href: '/system-design' },
  { title: 'Java & JVM Deep Dive', desc: 'Concurrency, GC, Virtual Threads & JMM', href: '/technical-knowledge/java/java-overview' },
  { title: 'Database Internals', desc: 'ACID, B+Tree, MVCC, WAL & replication', href: '/technical-knowledge/database/' },
];

export default function NotFound(): React.ReactNode {
  return (
    <Layout title="Page Not Found">
      <main
        style={{
          minHeight: '72vh',
          maxWidth: 880,
          margin: '0 auto',
          padding: '4.5rem 1.5rem 5rem',
          textAlign: 'center',
        }}
      >
        <div
          style={{
            display: 'inline-block',
            fontSize: '0.82rem',
            fontWeight: 800,
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            padding: '0.28rem 0.85rem',
            borderRadius: 999,
            background: 'rgba(248, 113, 113, 0.14)',
            border: '1px solid rgba(248, 113, 113, 0.35)',
            color: '#f87171',
            marginBottom: '1rem',
          }}
        >
          HTTP 404 · Route Not Found
        </div>

        <h1
          style={{
            fontSize: 'clamp(2.2rem, 5vw, 3.4rem)',
            fontWeight: 900,
            letterSpacing: '-0.03em',
            margin: '0 0 0.85rem',
          }}
        >
          This page moved or doesn&apos;t exist
        </h1>
        <p
          style={{
            fontSize: '1.05rem',
            color: 'var(--ifm-color-content-secondary)',
            maxWidth: 560,
            margin: '0 auto 2rem',
            lineHeight: 1.6,
          }}
        >
          Use Quick Jump to find any guide or interactive diagram instantly, or explore one of our top destinations below.
        </p>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '0.85rem', flexWrap: 'wrap', marginBottom: '3rem' }}>
          <button
            type="button"
            onClick={triggerCommandPalette}
            style={{
              padding: '0.72rem 1.35rem',
              borderRadius: 11,
              border: 'none',
              fontWeight: 800,
              fontSize: '0.95rem',
              cursor: 'pointer',
              background: 'linear-gradient(135deg, #10b981 0%, #34d399 100%)',
              color: '#06281c',
            }}
          >
            Open Quick Jump (⌘K)
          </button>
          <Link
            to="/"
            style={{
              padding: '0.72rem 1.35rem',
              borderRadius: 11,
              border: '1px solid rgba(148, 163, 184, 0.35)',
              fontWeight: 700,
              fontSize: '0.95rem',
              textDecoration: 'none',
              color: 'var(--ifm-font-color-base)',
            }}
          >
            ← Back to Home
          </Link>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
            gap: '0.95rem',
            textAlign: 'left',
          }}
        >
          {RECOVERY_LINKS.map((item) => (
            <Link
              key={item.href}
              to={item.href}
              style={{
                padding: '1.1rem 1.2rem',
                borderRadius: 14,
                border: '1px solid rgba(148, 163, 184, 0.22)',
                background: 'var(--ifm-background-surface-color)',
                textDecoration: 'none',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.3rem',
              }}
            >
              <span style={{ fontWeight: 800, fontSize: '0.98rem', color: 'var(--ifm-font-color-base)' }}>
                {item.title} →
              </span>
              <span style={{ fontSize: '0.84rem', color: 'var(--ifm-color-content-secondary)' }}>
                {item.desc}
              </span>
            </Link>
          ))}
        </div>
      </main>
    </Layout>
  );
}
