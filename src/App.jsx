import React, { useState, useEffect } from 'react';
import SetupPhase from './components/SetupPhase';
import AuctionArena from './components/AuctionArena';
import SummaryPhase from './components/SummaryPhase';

const STORAGE_KEY = 'student_auction_arena_session_v1';

const DEFAULT_SESSION = {
  phase: 'setup',
  muted: false,
  config: {
    budget: 1000,
    currency: 'Pts',
    groupCount: 4,
  },
  teams: [],
  pool: [],
  unsold: [],
  history: [],
};

function loadSavedSession() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SESSION;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_SESSION,
      ...parsed,
      config: { ...DEFAULT_SESSION.config, ...(parsed.config || {}) },
    };
  } catch {
    return DEFAULT_SESSION;
  }
}

export default function App() {
  const [session, setSession] = useState(loadSavedSession);
  const [showRestartModal, setShowRestartModal] = useState(false);

  const { phase, muted, config, teams, pool, unsold, history } = session;

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    } catch {
      // Ignore storage quota or privacy mode errors
    }
  }, [session]);

  const handleStartAuction = ({ budget, currency, configuredTeams, remainingPool }) => {
    setSession((prev) => ({
      ...prev,
      phase: 'auction',
      config: { budget, currency, groupCount: configuredTeams.length },
      teams: configuredTeams,
      pool: remainingPool,
      unsold: [],
      history: [],
    }));
  };

  const handleSellStudent = (studentName, teamId, bidAmount) => {
    setSession((prev) => ({
      ...prev,
      teams: prev.teams.map((team) =>
        team.id === teamId
          ? {
              ...team,
              remainingBudget: team.remainingBudget - bidAmount,
              members: [...team.members, { name: studentName, price: bidAmount }],
            }
          : team
      ),
      pool: prev.pool.filter((name) => name !== studentName),
      history: [...prev.history, { type: 'sold', studentName, teamId, bidAmount }],
    }));
  };

  const handleMarkUnsold = (studentName) => {
    setSession((prev) => ({
      ...prev,
      pool: prev.pool.filter((name) => name !== studentName),
      unsold: [...prev.unsold, studentName],
      history: [...prev.history, { type: 'unsold', studentName }],
    }));
  };

  const handleReauctionUnsold = () => {
    setSession((prev) => ({
      ...prev,
      pool: [...prev.pool, ...prev.unsold],
      unsold: [],
    }));
  };

  const handleUndo = () => {
    setSession((prev) => {
      if (prev.history.length === 0) return prev;
      const last = prev.history[prev.history.length - 1];
      const nextHistory = prev.history.slice(0, -1);

      if (last.type === 'sold') {
        return {
          ...prev,
          teams: prev.teams.map((team) =>
            team.id === last.teamId
              ? {
                  ...team,
                  remainingBudget: team.remainingBudget + last.bidAmount,
                  members: team.members.filter((m) => m.name !== last.studentName),
                }
              : team
          ),
          pool: [...prev.pool, last.studentName],
          history: nextHistory,
        };
      }

      if (last.type === 'unsold') {
        return {
          ...prev,
          unsold: prev.unsold.filter((name) => name !== last.studentName),
          pool: [...prev.pool, last.studentName],
          history: nextHistory,
        };
      }

      return prev;
    });
  };

  const handleToggleMute = () => {
    setSession((prev) => ({ ...prev, muted: !prev.muted }));
  };

  const handleConfirmReset = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    setSession((prev) => ({ ...DEFAULT_SESSION, muted: prev.muted }));
    setShowRestartModal(false);
  };

  return (
    <div className="app-shell">
      <header className="top-bar">
        <div className="brand">
          <span className="brand-icon">🔨</span>
          <div>
            <h1>STUDENT AUCTION ARENA</h1>
            <span className="brand-sub">Live Classroom Draft & Bidding</span>
          </div>
        </div>

        <div className="header-actions">
          <button
            className="btn-ghost"
            onClick={handleToggleMute}
            title="Toggle Sound Effects"
          >
            {muted ? '🔇 Muted' : '🔊 Sound On'}
          </button>
          {phase !== 'setup' && (
            <button
              className="btn-ghost danger-text"
              onClick={() => setShowRestartModal(true)}
            >
              ↺ Restart
            </button>
          )}
        </div>
      </header>

      <main className="main-container">
        {phase === 'setup' && <SetupPhase onStartAuction={handleStartAuction} />}

        {phase === 'auction' && (
          <AuctionArena
            config={config}
            teams={teams}
            pool={pool}
            unsold={unsold}
            historyCount={history.length}
            muted={muted}
            onSell={handleSellStudent}
            onUnsold={handleMarkUnsold}
            onReauctionUnsold={handleReauctionUnsold}
            onUndo={handleUndo}
            onFinish={() => setSession((prev) => ({ ...prev, phase: 'summary' }))}
          />
        )}

        {phase === 'summary' && (
          <SummaryPhase
            config={config}
            teams={teams}
            unsold={unsold}
            onReset={() => setShowRestartModal(true)}
          />
        )}
      </main>

      <footer className="app-footer">
        Developed by <strong>Anup Kumar Jha</strong>
      </footer>

      {showRestartModal && (
        <div
          className="confirm-overlay"
          onClick={() => setShowRestartModal(false)}
        >
          <div
            className="confirm-modal glass-panel"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="confirm-icon">⚠️</div>
            <h3>Restart Auction?</h3>
            <p>
              This will permanently clear all current teams, budgets, and bidding
              progress. Are you sure you want to start over?
            </p>
            <div className="confirm-actions">
              <button
                className="btn-ghost"
                onClick={() => setShowRestartModal(false)}
              >
                Cancel
              </button>
              <button className="btn-danger" onClick={handleConfirmReset}>
                Yes, Restart
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
