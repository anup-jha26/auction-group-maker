import React, { useState } from 'react';

export default function SummaryPhase({ config, teams, unsold, onReset }) {
    const [copied, setCopied] = useState(false);

    const allSales = teams.flatMap((t) =>
        t.members.map((m) => ({ ...m, teamName: t.name, teamColor: t.color }))
    );

    const starPick = allSales.reduce(
        (best, curr) => (!best || curr.price > best.price ? curr : best),
        null
    );

    const totalSpent = allSales.reduce((sum, item) => sum + item.price, 0);

    const biggestSpender = teams.reduce((top, team) => {
        const spent = team.initialBudget - team.remainingBudget;
        const topSpent = top ? top.initialBudget - top.remainingBudget : -1;
        return spent > topSpent ? team : top;
    }, null);

    const handleCopyList = () => {
        const lines = teams.map((t) => {
            const membersText =
                t.members.length > 0
                    ? t.members.map((m) => `  - ${m.name} (${m.price} ${config.currency})`).join('\n')
                    : '  - (No additional members)';
            return `${t.name} [Captain: ${t.captain}] | Remaining: ${t.remainingBudget} ${config.currency}\n${membersText}`;
        });

        if (unsold.length > 0) {
            lines.push(`\nUnsold Students: ${unsold.join(', ')}`);
        }

        navigator.clipboard.writeText(lines.join('\n\n'));
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <section className="summary-wrapper">
            <div className="summary-hero glass-panel">
                <h2>🏆 Auction Complete!</h2>
                <div className="stats-row">
                    <div className="stat-box">
                        <span className="stat-label">⭐ Star Pick</span>
                        <strong>{starPick ? `${starPick.name}` : 'N/A'}</strong>
                        {starPick && (
                            <small>
                                {starPick.price} {config.currency} ({starPick.teamName})
                            </small>
                        )}
                    </div>

                    <div className="stat-box">
                        <span className="stat-label">💰 Total Purse Spent</span>
                        <strong>
                            {totalSpent} {config.currency}
                        </strong>
                        <small>{allSales.length} students drafted</small>
                    </div>

                    <div className="stat-box">
                        <span className="stat-label">🔥 Biggest Spender</span>
                        <strong>{biggestSpender ? biggestSpender.name : 'N/A'}</strong>
                        {biggestSpender && (
                            <small>
                                Spent {biggestSpender.initialBudget - biggestSpender.remainingBudget}{' '}
                                {config.currency}
                            </small>
                        )}
                    </div>
                </div>

                <div className="summary-actions">
                    <button className="btn-primary" onClick={handleCopyList}>
                        {copied ? '✅ Copied to Clipboard!' : '📋 Copy Team List'}
                    </button>
                    <button className="btn-secondary" onClick={onReset}>
                        🔁 Start New Auction
                    </button>
                </div>
            </div>

            <div className="teams-grid">
                {teams.map((team) => (
                    <div
                        key={team.id}
                        className="team-card glass-panel"
                        style={{ borderTop: `4px solid ${team.color}` }}
                    >
                        <div className="team-card-top">
                            <div>
                                <h4>{team.name}</h4>
                                <span className="captain-tag">👑 Captain: {team.captain}</span>
                            </div>
                            <div className="purse-badge" style={{ color: team.color }}>
                                {team.remainingBudget} <small>{config.currency} left</small>
                            </div>
                        </div>

                        <ul className="roster-list">
                            {team.members.length === 0 ? (
                                <li className="empty-roster">Only Captain</li>
                            ) : (
                                team.members.map((m, idx) => (
                                    <li key={idx}>
                                        <span>{m.name}</span>
                                        <span className="price-tag">
                                            {m.price} {config.currency}
                                        </span>
                                    </li>
                                ))
                            )}
                        </ul>
                    </div>
                ))}
            </div>

            {unsold.length > 0 && (
                <div className="glass-panel unsold-summary">
                    <h4>Unsold Students ({unsold.length})</h4>
                    <p>{unsold.join(', ')}</p>
                </div>
            )}
        </section>
    );
}