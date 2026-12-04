import React, { useEffect, useState } from 'react';
import Link from '@docusaurus/Link';
import {
  BookmarkedDoc,
  InterviewGoal,
  clearInterviewGoal,
  getBookmarkedDocs,
  getDaysUntilDate,
  getInterviewGoal,
  saveInterviewGoal,
  toggleBookmarkedDoc,
} from '../utils/learningHelpers';

interface Props {
  readCount: number;
  totalArticles: number;
}

/**
 * Modular Profile Study Hub:
 * 1. Saved Study List (Bookmarks from doc pages with 1-click remove)
 * 2. Interview Countdown & Daily Study Pace Calculator
 * 3. Spaced Repetition Review Queue (bookmarks saved > 7 days ago)
 */
export default function ProfileStudyHub({ readCount, totalArticles }: Props): React.ReactNode {
  const [bookmarks, setBookmarks] = useState<BookmarkedDoc[]>([]);
  const [goal, setGoal] = useState<InterviewGoal | null>(null);
  const [editingGoal, setEditingGoal] = useState(false);
  const [roleInput, setRoleInput] = useState('Senior / Staff Backend Interview');
  const [dateInput, setDateInput] = useState('');

  useEffect(() => {
    setBookmarks(getBookmarkedDocs());
    const savedGoal = getInterviewGoal();
    if (savedGoal) {
      setGoal(savedGoal);
      setRoleInput(savedGoal.targetRole);
      setDateInput(savedGoal.targetDate);
    }
  }, []);

  const handleRemoveBookmark = (docPath: string, title: string) => {
    const res = toggleBookmarkedDoc(docPath, title);
    setBookmarks(res.list);
  };

  const handleSaveGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dateInput) return;
    const next: InterviewGoal = {
      targetRole: roleInput.trim() || 'Target Engineering Interview',
      targetDate: dateInput,
    };
    saveInterviewGoal(next);
    setGoal(next);
    setEditingGoal(false);
  };

  const handleClearGoal = () => {
    clearInterviewGoal();
    setGoal(null);
    setEditingGoal(false);
  };

  const daysLeft = goal ? getDaysUntilDate(goal.targetDate) : null;
  const remainingDocs = Math.max(0, totalArticles - readCount);
  const recommendedDailyDocs =
    daysLeft && daysLeft > 0 ? Math.max(1, Math.min(8, Math.ceil(Math.min(remainingDocs, 60) / daysLeft))) : null;

  const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
  const reviewQueue = bookmarks.filter((b) => Date.now() - b.savedAt >= sevenDaysMs);

  return (
    <section className="profile-study-hub" aria-label="Study List and Interview Countdown">
      {/* Interview Countdown Card */}
      <div className="profile-study-card">
        <div className="profile-study-header">
          <div>
            <div className="profile-study-eyebrow">Interview Readiness</div>
            <h3 className="profile-study-title">Target Interview Countdown</h3>
          </div>
          {!editingGoal && (
            <button
              type="button"
              className="profile-study-btn"
              onClick={() => setEditingGoal(true)}
            >
              {goal ? 'Edit Goal' : '+ Set Interview Date'}
            </button>
          )}
        </div>

        {editingGoal ? (
          <form onSubmit={handleSaveGoal} className="profile-goal-form">
            <input
              type="text"
              className="profile-goal-input"
              value={roleInput}
              onChange={(e) => setRoleInput(e.target.value)}
              placeholder="e.g. Google L5 Backend Interview"
              required
            />
            <input
              type="date"
              className="profile-goal-input"
              value={dateInput}
              onChange={(e) => setDateInput(e.target.value)}
              required
            />
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button type="submit" className="profile-study-btn profile-study-btn--primary">
                Save Target
              </button>
              <button
                type="button"
                className="profile-study-btn"
                onClick={() => setEditingGoal(false)}
              >
                Cancel
              </button>
              {goal && (
                <button
                  type="button"
                  className="profile-study-btn"
                  onClick={handleClearGoal}
                >
                  Clear
                </button>
              )}
            </div>
          </form>
        ) : goal && daysLeft !== null ? (
          <div className="profile-goal-summary">
            <div className="profile-goal-days">
              {daysLeft > 0 ? `${daysLeft}d` : daysLeft === 0 ? 'Today!' : 'Done'}
            </div>
            <div>
              <div className="profile-goal-role">{goal.targetRole}</div>
              <div className="profile-goal-meta">
                Target Date: <strong>{goal.targetDate}</strong>
                {recommendedDailyDocs ? ` · Suggested pace: ${recommendedDailyDocs} deep-dive docs/day` : ''}
              </div>
            </div>
          </div>
        ) : (
          <p className="profile-study-empty">
            Set your target interview date to unlock a live countdown in your Homepage Cockpit and a daily study pace recommendation.
          </p>
        )}
      </div>

      {/* Saved Study List (Bookmarks) + Review Queue */}
      <div className="profile-study-card">
        <div className="profile-study-header">
          <div>
            <div className="profile-study-eyebrow">Personal Queue</div>
            <h3 className="profile-study-title">Saved Study List ({bookmarks.length})</h3>
          </div>
          <Link to="/popular" className="profile-study-btn" style={{ textDecoration: 'none' }}>
            Browse Popular →
          </Link>
        </div>

        {reviewQueue.length > 0 && (
          <div className="profile-review-banner">
            <strong>Spaced Repetition:</strong> {reviewQueue.length} saved{' '}
            {reviewQueue.length === 1 ? 'article is' : 'articles are'} older than 7 days — great time for a quick refresher!
          </div>
        )}

        {bookmarks.length === 0 ? (
          <p className="profile-study-empty">
            No saved articles yet. Click <strong>Save Article</strong> at the top or bottom of any documentation page to build your interview study queue.
          </p>
        ) : (
          <div className="profile-bookmark-list">
            {bookmarks.map((item) => {
              const dueForReview = Date.now() - item.savedAt >= sevenDaysMs;
              return (
                <div key={item.path} className="profile-bookmark-row">
                  <Link to={item.path} className="profile-bookmark-link">
                    <span className="profile-bookmark-title">{item.title}</span>
                    {dueForReview && <span className="profile-review-pill">Due for Review</span>}
                  </Link>
                  <button
                    type="button"
                    className="profile-bookmark-remove"
                    onClick={() => handleRemoveBookmark(item.path, item.title)}
                    aria-label={`Remove ${item.title} from study list`}
                  >
                    Remove
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
