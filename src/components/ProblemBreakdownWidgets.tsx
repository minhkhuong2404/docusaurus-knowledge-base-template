import React, { useState } from 'react';
import Link from '@docusaurus/Link';
import styles from './ProblemBreakdownWidgets.module.css';

export interface PatternLink {
  label: string;
  href?: string;
}

export interface ProblemBreakdownHeaderProps {
  category?: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  patterns: PatternLink[];
  companies?: string[];
  estimatedTime?: string;
}

export function ProblemBreakdownHeader({
  category = 'Common Problems',
  difficulty,
  patterns,
  companies = [],
  estimatedTime,
}: ProblemBreakdownHeaderProps): React.JSX.Element {
  const diffClass =
    difficulty === 'Easy'
      ? styles.diffEasy
      : difficulty === 'Medium'
        ? styles.diffMedium
        : styles.diffHard;

  return (
    <div className={styles.headerCard}>
      <div className={styles.headerTopRow}>
        <span className={styles.eyebrow}>{category}</span>
        <span className={`${styles.metaPill} ${diffClass}`}>{difficulty}</span>
        {patterns.map((p) =>
          p.href ? (
            <Link key={p.label} to={p.href} className={`${styles.metaPill} ${styles.patternPill}`}>
              {p.label}
            </Link>
          ) : (
            <span key={p.label} className={`${styles.metaPill} ${styles.patternPill}`}>
              {p.label}
            </span>
          )
        )}
        {estimatedTime ? <span className={`${styles.metaPill} ${styles.timePill}`}>{estimatedTime}</span> : null}
      </div>
      {companies.length > 0 ? (
        <div className={styles.companyRow}>
          <span className={styles.companyLabel}>Asked at:</span>
          {companies.map((c) => (
            <span key={c} className={styles.companyChip}>
              {c}
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export interface TryItYourselfPromptProps {
  title?: string;
  question: string;
  hint?: string;
  children?: React.ReactNode;
}

export function TryItYourselfPrompt({
  title = 'Try It Yourself First',
  question,
  hint,
  children,
}: TryItYourselfPromptProps): React.JSX.Element {
  const [revealed, setRevealed] = useState(false);

  return (
    <div className={styles.tryCard}>
      <div className={styles.tryHeader}>
        <span className={styles.tryTitle}>
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="10" />
            <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
            <line x1="12" y1="17" x2="12.01" y2="17" />
          </svg>
          {title}
        </span>
        {children ? (
          <button type="button" className={styles.tryToggle} onClick={() => setRevealed((r) => !r)}>
            {revealed ? 'Hide Key Points' : 'Show Key Points'}
          </button>
        ) : null}
      </div>
      <p className={styles.tryQuestion}>{question}</p>
      {hint ? <p className={styles.tryHint}>{hint}</p> : null}
      {children && revealed ? <div className={styles.tryBody}>{children}</div> : null}
    </div>
  );
}

export interface SolutionTierAccordionProps {
  tier: 'bad' | 'good' | 'great';
  title: string;
  summary?: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}

export function SolutionTierAccordion({
  tier,
  title,
  summary,
  defaultOpen = false,
  children,
}: SolutionTierAccordionProps): React.JSX.Element {
  const [open, setOpen] = useState(defaultOpen);

  const tierClass = tier === 'bad' ? styles.tierBad : tier === 'good' ? styles.tierGood : styles.tierGreat;
  const badgeClass = tier === 'bad' ? styles.badgeBad : tier === 'good' ? styles.badgeGood : styles.badgeGreat;
  const badgeLabel = tier === 'bad' ? 'Bad Solution' : tier === 'good' ? 'Good Solution' : 'Great Solution';

  return (
    <div className={`${styles.tierCard} ${tierClass}`}>
      <button
        type="button"
        className={styles.tierTrigger}
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
      >
        <div>
          <div className={styles.tierHeading}>
            <span className={`${styles.tierBadge} ${badgeClass}`}>{badgeLabel}</span>
            <span className={styles.tierTitleText}>{title}</span>
          </div>
          {summary ? <div className={styles.tierSummary}>{summary}</div> : null}
        </div>
        <span className={styles.tierChevron}>{open ? '▲ Hide' : '▼ Expand'}</span>
      </button>
      {open ? <div className={styles.tierBody}>{children}</div> : null}
    </div>
  );
}

export interface PatternCalloutProps {
  pattern: string;
  href: string;
  summary: string;
}

export function PatternCallout({ pattern, href, summary }: PatternCalloutProps): React.JSX.Element {
  return (
    <div className={styles.patternCard}>
      <div>
        <div className={styles.patternEyebrow}>Core Architecture Pattern</div>
        <div className={styles.patternName}>{pattern}</div>
        <div className={styles.patternSummary}>{summary}</div>
      </div>
      <Link to={href} className={styles.patternLink}>
        Read Pattern Deep Dive →
      </Link>
    </div>
  );
}

export interface LevelExpectation {
  ratio: string;
  summary: string;
  bar: string[];
}

export interface LevelExpectationsGridProps {
  mid: LevelExpectation;
  senior: LevelExpectation;
  staff: LevelExpectation;
}

export function LevelExpectationsGrid({ mid, senior, staff }: LevelExpectationsGridProps): React.JSX.Element {
  const columns: Array<{ title: string; cls: string; data: LevelExpectation }> = [
    { title: 'Mid-Level (L4)', cls: styles.levelMid, data: mid },
    { title: 'Senior (L5)', cls: styles.levelSenior, data: senior },
    { title: 'Staff+ (L6+)', cls: styles.levelStaff, data: staff },
  ];

  return (
    <div className={styles.levelGrid}>
      {columns.map((col) => (
        <div key={col.title} className={`${styles.levelCard} ${col.cls}`}>
          <div className={styles.levelHeader}>
            <span className={styles.levelTitle}>{col.title}</span>
            <span className={styles.levelRatio}>{col.data.ratio}</span>
          </div>
          <p className={styles.levelSummary}>{col.data.summary}</p>
          <ul className={styles.levelList}>
            {col.data.bar.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
