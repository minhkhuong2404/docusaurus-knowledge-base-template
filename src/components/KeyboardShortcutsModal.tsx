import React, { useEffect, useState } from 'react';

const SHORTCUTS = [
  { keys: ['⌘K', 'Ctrl+K'], desc: 'Open Quick Jump Command Palette (docs, apps & 765+ diagrams)' },
  { keys: ['Shift', 'F'], desc: 'Toggle Zen Focus Reading Mode (hide sidebar & TOC)' },
  { keys: ['?'], desc: 'Open / close this Keyboard Shortcuts cheatsheet' },
  { keys: ['Esc'], desc: 'Close active modal or exit Zen Focus Mode' },
];

export default function KeyboardShortcutsModal(): React.ReactNode {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditable =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if (isEditable) return;

      if (e.key === '?' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        setOpen((v) => !v);
      } else if (e.shiftKey && e.key.toLowerCase() === 'f' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        document.documentElement.classList.toggle('zen-focus-mode');
      } else if (e.key === 'Escape') {
        if (open) {
          setOpen(false);
        } else if (document.documentElement.classList.contains('zen-focus-mode')) {
          document.documentElement.classList.remove('zen-focus-mode');
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Keyboard Shortcuts"
      onClick={() => setOpen(false)}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1450,
        background: 'rgba(2, 6, 23, 0.72)',
        backdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: 500,
          borderRadius: 16,
          border: '1px solid rgba(56, 189, 248, 0.32)',
          background: '#0b1020',
          color: '#f8fafc',
          padding: '1.35rem',
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.65)',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '1rem',
            paddingBottom: '0.75rem',
            borderBottom: '1px solid rgba(148, 163, 184, 0.18)',
          }}
        >
          <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800, color: '#f8fafc' }}>
            Keyboard Shortcuts
          </h3>
          <button
            type="button"
            onClick={() => setOpen(false)}
            style={{
              background: 'rgba(148, 163, 184, 0.15)',
              border: '1px solid rgba(148, 163, 184, 0.28)',
              color: '#cbd5e1',
              borderRadius: 8,
              padding: '0.25rem 0.6rem',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            Esc
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
          {SHORTCUTS.map((s) => (
            <div
              key={s.desc}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '1rem',
                padding: '0.5rem 0.65rem',
                borderRadius: 10,
                background: 'rgba(15, 23, 42, 0.6)',
              }}
            >
              <span style={{ fontSize: '0.88rem', color: '#cbd5e1' }}>{s.desc}</span>
              <span style={{ display: 'inline-flex', gap: '0.3rem', flexShrink: 0 }}>
                {s.keys.map((k) => (
                  <kbd
                    key={k}
                    style={{
                      fontSize: '0.76rem',
                      fontWeight: 700,
                      padding: '0.2rem 0.5rem',
                      borderRadius: 6,
                      background: 'rgba(56, 189, 248, 0.16)',
                      border: '1px solid rgba(56, 189, 248, 0.35)',
                      color: '#7dd3fc',
                    }}
                  >
                    {k}
                  </kbd>
                ))}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
