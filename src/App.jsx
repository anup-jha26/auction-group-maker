import React, { useState } from 'react';
import SetupPhase from './components/SetupPhase';
import AuctionArena from './components/AuctionArena';
import SummaryPhase from './components/SummaryPhase';

export default function App() {
  const [phase, setPhase] = useState('setup'); // 'setup' | 'auction' | 'summary'
  const [muted, setMuted] = useState(false);

  const [config, setConfig] = useState({
    budget: 1000,
    currency: 'Pts',
    groupCount: 4,
  });

  const [teams, setTeams] = useState([]);
  const [pool, setPool] = useState([]);
  const [unsold, setUnsold] = useState([]);
  const [history, setHistory] = useState([]); // for Undo

  const handleStartAuction = ({ budget, currency, configuredTeams, remainingPool }) => {
    setConfig({ budget, currency, groupCount: configuredTeams.length });
    setTeams(configuredTeams);
    setPool(remainingPool);
    setUnsold([]);
    setHistory([]);
    setPhase('auction');
  };

  const handleSellStudent = (studentName, teamId, bidAmount) => {
    setTeams((prev) =>
      prev.map((team) =>
        team.id === teamId
          ? {
            ...team,
            remainingBudget: team.remainingBudget - bidAmount,
            members: [...team.members, { name: studentName, price: bidAmount }],
          }
          : team
      )
    );
    setPool((prev) => prev.filter((name) => name !== studentName));
    setHistory((prev) => [...prev, { type: 'sold', studentName, teamId, bidAmount }]);
  };

  const handleMarkUnsold = (studentName) => {
    setPool((prev) => prev.filter((name) => name !== studentName));
    setUnsold((prev) => [...prev, studentName]);
    setHistory((prev) => [...prev, { type: 'unsold', studentName }]);
  };

  const handleReauctionUnsold = () => {
    setPool((prev) => [...prev, ...unsold]);
    setUnsold([]);
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    const last = history[history.length - 1];
    setHistory((prev) => prev.slice(0, -1));

    if (last.type === 'sold') {
      setTeams((prev) =>
        prev.map((team) =>
          team.id === last.teamId
            ? {
              ...team,
              remainingBudget: team.remainingBudget + last.bidAmount,
              members: team.members.filter((m) => m.name !== last.studentName),
            }
            : team
        )
      );
      setPool((prev) => [...prev, last.studentName]);
    } else if (last.type === 'unsold') {
      setUnsold((prev) => prev.filter((name) => name !== last.studentName));
      setPool((prev) => [...prev, last.studentName]);
    }
  };

  const handleReset = () => {
    setPhase('setup');
    setTeams([]);
    setPool([]);
    setUnsold([]);
    setHistory([]);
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
            onClick={() => setMuted((m) => !m)}
            title="Toggle Sound Effects"
          >
            {muted ? '🔇 Muted' : '🔊 Sound On'}
          </button>
          {phase !== 'setup' && (
            <button className="btn-ghost danger-text" onClick={handleReset}>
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
            onFinish={() => setPhase('summary')}
          />
        )}

        {phase === 'summary' && (
          <SummaryPhase
            config={config}
            teams={teams}
            unsold={unsold}
            onReset={handleReset}
          />
        )}
      </main>

      <footer className="app-footer">
        Developed by <strong>Anup Kumar Jha</strong>
      </footer>
    </div>
  );
}