import {
  collection,
  doc,
  getDocs,
  increment,
  limit,
  orderBy,
  query,
  setDoc,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../config/firebase';

export interface LivePageViewEntry {
  path: string;
  title: string;
  category: string;
  views: number;
  todayViews: number;
  lastViewedAt: number;
}

const COLLECTION_NAME = 'pageViews';
const SESSION_KEY = 'kb_counted_page_views_v1';
const CACHE_TTL_MS = 60_000;

let cachedEntries: LivePageViewEntry[] | null = null;
let cachedAt = 0;

const CATEGORY_PREFIXES: Array<[string, string]> = [
  ['/technical-knowledge/java', 'Java & JVM'],
  ['/technical-knowledge/spring', 'Spring & Boot'],
  ['/technical-knowledge/system-design', 'System Design'],
  ['/system-design', 'System Design'],
  ['/technical-knowledge/database', 'Database Internals'],
  ['/technical-knowledge/kafka', 'Kafka & Streaming'],
  ['/technical-knowledge/redis', 'Redis & Caching'],
  ['/technical-knowledge/networking', 'Networking & Protocols'],
  ['/technical-knowledge/security', 'Security & Auth'],
  ['/security', 'Security & Auth'],
  ['/technical-knowledge/devops', 'DevOps & K8s'],
  ['/devops', 'DevOps & K8s'],
  ['/technical-knowledge/aws', 'AWS & Cloud'],
  ['/aws', 'AWS & Cloud'],
  ['/technical-knowledge/banking', 'Banking & FinTech'],
  ['/banking', 'Banking & FinTech'],
  ['/technical-knowledge/dsa', 'DSA & Algorithms'],
  ['/technical-knowledge/design-patterns', 'Design Patterns'],
  ['/technical-knowledge/interview-questions', 'Interview Prep'],
  ['/books', 'Engineering Books'],
  ['/arcade', 'Interactive Apps'],
  ['/mock-interview', 'Interactive Apps'],
  ['/diagrams', 'Interactive Apps'],
  ['/hub', 'Interactive Apps'],
  ['/tech-english', 'Interactive Apps'],
  ['/leaderboard', 'Interactive Apps'],
];

export const EXCLUDED_TRACK_PREFIXES = ['/login', '/profile', '/stats', '/popular', '/404', '/search'];

export function isTrackableSitePath(pathname: string): boolean {
  const normalized = normalizeTrackPath(pathname).toLowerCase();
  return !EXCLUDED_TRACK_PREFIXES.some(
    (prefix) => normalized === prefix || normalized.startsWith(`${prefix}/`)
  );
}

export function detectPageCategory(pathname: string): string {
  const lower = normalizeTrackPath(pathname).toLowerCase();
  if (lower === '/') return 'Home';
  for (const [prefix, label] of CATEGORY_PREFIXES) {
    if (lower === prefix || lower.startsWith(`${prefix}/`)) {
      return label;
    }
  }
  return 'Knowledge Base';
}

export function normalizeTrackPath(rawPath: string): string {
  if (!rawPath) return '/';
  let p = rawPath.split('?')[0].split('#')[0].trim();
  if (!p.startsWith('/')) p = `/${p}`;
  if (p.length > 1 && p.endsWith('/')) {
    p = p.replace(/\/+$/, '');
  }
  return p || '/';
}

/**
 * Produces a Firestore-safe document ID from any URL pathname.
 */
export function encodePageDocId(rawPath: string): string {
  const normalized = normalizeTrackPath(rawPath);
  const slug = normalized
    .replace(/^\/+/, '')
    .replace(/[^a-zA-Z0-9_-]+/g, '__')
    .slice(0, 180);
  return slug || 'root';
}

function getTodayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

function hasCountedInSession(normalizedPath: string): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const raw = window.sessionStorage.getItem(SESSION_KEY);
    if (!raw) return false;
    const set = JSON.parse(raw);
    return Array.isArray(set) && set.includes(normalizedPath);
  } catch {
    return false;
  }
}

function markCountedInSession(normalizedPath: string): void {
  if (typeof window === 'undefined') return;
  try {
    const raw = window.sessionStorage.getItem(SESSION_KEY);
    const list: string[] = raw ? JSON.parse(raw) : [];
    if (!list.includes(normalizedPath)) {
      list.push(normalizedPath);
      window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(list.slice(-150)));
    }
  } catch {
    // Ignore storage errors
  }
}

/**
 * Records a deduplicated page view in Firestore during browser idle time
 * so it never blocks paint, animations, or user interaction.
 */
export function recordLivePageView(rawPath: string, title: string): void {
  if (typeof window === 'undefined' || !isFirebaseConfigured) return;

  const normalized = normalizeTrackPath(rawPath);
  if (!isTrackableSitePath(normalized)) return;
  if (hasCountedInSession(normalized)) return;
  markCountedInSession(normalized);

  const runWrite = () => {
    const docId = encodePageDocId(normalized);
    const today = getTodayIsoDate();
    const docRef = doc(db, COLLECTION_NAME, docId);
    const safeTitle = (title || normalized).trim().slice(0, 140);

    setDoc(
      docRef,
      {
        path: normalized,
        title: safeTitle,
        category: detectPageCategory(normalized),
        views: increment(1),
        [`daily.${today}`]: increment(1),
        lastViewedAt: Date.now(),
      },
      { merge: true }
    ).catch(() => {
      // Silently ignore offline / permission errors so UX is never impacted
    });
  };

  const w = window as unknown as {
    requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
  };
  if (typeof w.requestIdleCallback === 'function') {
    w.requestIdleCallback(runWrite, { timeout: 2500 });
  } else {
    window.setTimeout(runWrite, 1500);
  }
}

/**
 * Fetches Top N most-visited pages from Firestore with a 60s in-memory cache.
 * Uses a single bounded query (limit 50) instead of an open realtime listener.
 */
export async function fetchLivePopularPages(
  maxResults = 50,
  forceRefresh = false
): Promise<LivePageViewEntry[]> {
  if (!isFirebaseConfigured) return [];

  const now = Date.now();
  if (!forceRefresh && cachedEntries && now - cachedAt < CACHE_TTL_MS) {
    return cachedEntries;
  }

  try {
    const colRef = collection(db, COLLECTION_NAME);
    const q = query(colRef, orderBy('views', 'desc'), limit(maxResults));
    const snap = await getDocs(q);
    const today = getTodayIsoDate();
    const list: LivePageViewEntry[] = [];

    snap.forEach((docSnap) => {
      const data = docSnap.data() as Record<string, any>;
      if (!data || typeof data.path !== 'string') return;
      const views = typeof data.views === 'number' ? data.views : 0;
      if (views <= 0) return;

      const dailyMap = data.daily && typeof data.daily === 'object' ? data.daily : {};
      const todayViews = typeof dailyMap[today] === 'number' ? dailyMap[today] : 0;

      list.push({
        path: data.path,
        title: typeof data.title === 'string' && data.title.trim() ? data.title : data.path,
        category: typeof data.category === 'string' ? data.category : detectPageCategory(data.path),
        views,
        todayViews,
        lastViewedAt: typeof data.lastViewedAt === 'number' ? data.lastViewedAt : 0,
      });
    });

    list.sort((a, b) => b.views - a.views);
    cachedEntries = list;
    cachedAt = now;
    return list;
  } catch {
    return cachedEntries || [];
  }
}
