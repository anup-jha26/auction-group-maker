import React, { useState, useRef, useEffect } from 'react';
import { playTick, playReveal, playSold, playUnsold } from '../utils/soundEffects';
import { fireConfetti } from '../utils/confetti';

export default function AuctionArena({
    config,
    teams,
    pool,
    unsold,
    historyCount,
    muted,
    onSell,
    onUnsold,
    onReauctionUnsold,
    onUndo,
    onFinish,
}) {
    const [isSpinning, setIsSpinning] = useState(false);
    const [displayName, setDisplayName] = useState('');
    const [currentStudent, setCurrentStudent] = useState(null);

    const [selectedTeamId, setSelectedTeamId] = useState('');
    const [bidAmount, setBidAmount] = useState(0);
    const [bidError, setBidError] = useState('');

    const [soldBanner, setSoldBanner] = useState(null);
    const spinTimerRef = useRef(null);

    useEffect(() => {
        return () => {
            if (spinTimerRef.current) clearTimeout(spinTimerRef.current);
        };
    }, []);

    const handleDrawRandom = () => {
        if (pool.length === 0 || isSpinning) return;

        setIsSpinning(true);
        setCurrentStudent(null);
        setSelectedTeamId('');
        setBidAmount(0);
        setBidError('');

        const winner = pool[Math.floor(Math.random() * pool.length)];
        let ticks = 0;
        const totalTicks = 22;

        const runTick = () => {
            ticks++;
            const randomPreview = pool[Math.floor(Math.random() * pool.length)];
            setDisplayName(randomPreview);
            playTick(muted);

            if (ticks < totalTicks) {
                const delay = 40 + Math.pow(ticks / totalTicks, 2) * 140; // decelerates smoothly
                spinTimerRef.current = setTimeout(runTick, delay);
            } else {
                setDisplayName(winner);
                setCurrentStudent(winner);
                setIsSpinning(false);
                playReveal(muted);
            }
        };

        runTick();
    };

    const selectedTeam = teams.find((t) => t.id === selectedTeamId);

    const handleQuickAdd = (amt) => {
        setBidAmount((prev) => Math.max(0, Number(prev) + amt));
        setBidError('');
    };

    const handleConfirmSold = () => {
        if (!currentStudent) return;
        if (!selectedTeam) {
            setBidError('Select the winning group first.');
            return;
        }
        const numericBid = Number(bidAmount);
        if (isNaN(numericBid) || numericBid < 0) {
            setBidError('Enter a valid bid amount (0 or higher).');
            return;
        }
        if (numericBid > selectedTeam.remainingBudget) {
            setBidError(
                `${selectedTeam.name} only has ${selectedTeam.remainingBudget} ${config.currency} left!`
            );
            return;
        }

        setBidError('');
        playSold(muted);
        fireConfetti();

        setSoldBanner({
            student: currentStudent,
            teamName: selectedTeam.name,
            teamColor: selectedTeam.color,
            price: numericBid,
        });

        onSell(currentStudent, selectedTeam.id, numericBid);
        setCurrentStudent(null);
        setDisplayName('');
        setSelectedTeamId('');
        setBidAmount(0);

        setTimeout(() => {
            setSoldBanner(null);
        }, 1800);
    };

    const handlePassUnsold = () => {
        if (!currentStudent) return;
        playUnsold(muted);
        onUnsold(currentStudent);
        setCurrentStudent(null);
        setDisplayName('');
        setSelectedTeamId('');
        setBidAmount(0);
        setBidError('');
    };

    const allDone = pool.length === 0 && !currentStudent;

    return (
        <div className="arena-layout">
            {/* SOLD STAMP OVERLAY */}
            {soldBanner && (
                <div className="sold-overlay">
                    <div className="sold-card" style={{ borderColor: soldBanner.teamColor }}>
                        <div className="sold-stamp">SOLD!</div>
                        <h2>{soldBanner.student}</h2>
                        <p>
                            to <strong style={{ color: soldBanner.teamColor }}>{soldBanner.teamName}</strong> for{' '}
                            <strong>
                                {soldBanner.price} {config.currency}
                            </strong>
                        </p>
                    </div>
                </div>
            )}

            {/* LEFT / TOP: SPOTLIGHT & BIDDING STAGE */}
            <section className="stage-panel glass-panel">
                <div className="stage-meta">
                    <span className="badge">Remaining in Pool: {pool.length}</span>
                    {unsold.length > 0 && <span className="badge warn">Unsold: {unsold.length}</span>}
                    <div className="stage-tools">
                        <button
                            className="btn-ghost btn-sm"
                            disabled={historyCount === 0 || isSpinning}
                            onClick={onUndo}
                        >
                            ↩ Undo Last
                        </button>
                    </div>
                </div>

                {/* SPOTLIGHT DISPLAY */}
                <div className={`spotlight-box ${isSpinning ? 'spinning' : ''} ${currentStudent ? 'locked' : ''}`}>
                    {isSpinning ? (
                        <>
                            <span className="spotlight-tag">PICKING NEXT STUDENT...</span>
                            <div className="spotlight-name slot-text">{displayName}</div>
                        </>
                    ) : currentStudent ? (
                        <>
                            <span className="spotlight-tag live">ON THE AUCTION BLOCK</span>
                            <div className="spotlight-name pop-in">{currentStudent}</div>
                        </>
                    ) : (
                        <div className="spotlight-idle">
                            {allDone ? (
                                <>
                                    <h3>Auction Pool Complete!</h3>
                                    <p>
                                        {unsold.length > 0
                                            ? `You still have ${unsold.length} unsold student(s). Re-auction them or finish up.`
                                            : 'All students have been drafted.'}
                                    </p>
                                </>
                            ) : (
                                <>
                                    <h3>Ready for the Next Pick?</h3>
                                    <p>Hit the button below to randomly draw from the remaining students.</p>
                                </>
                            )}
                        </div>
                    )}
                </div>

                {/* PRIMARY ACTION BUTTONS */}
                {!currentStudent && !isSpinning && (
                    <div className="draw-actions">
                        {pool.length > 0 ? (
                            <button className="btn-primary btn-xl pulse-btn" onClick={handleDrawRandom}>
                                🎰 Draw Random Student
                            </button>
                        ) : (
                            <div className="finish-actions">
                                {unsold.length > 0 && (
                                    <button className="btn-secondary btn-lg" onClick={onReauctionUnsold}>
                                        🔄 Re-Auction Unsold ({unsold.length})
                                    </button>
                                )}
                                <button className="btn-primary btn-lg" onClick={onFinish}>
                                    🏆 View Final Teams & Summary
                                </button>
                            </div>
                        )}
                    </div>
                )}

                {/* BIDDING CONTROLS WHEN STUDENT IS ACTIVE */}
                {currentStudent && !isSpinning && (
                    <div className="bid-controls">
                        <div className="bid-section">
                            <label>1. Select Winning Group</label>
                            <div className="team-select-grid">
                                {teams.map((team) => {
                                    const isSelected = team.id === selectedTeamId;
                                    const canAfford = team.remainingBudget >= Number(bidAmount || 0);
                                    return (
                                        <button
                                            key={team.id}
                                            type="button"
                                            className={`team-chip ${isSelected ? 'selected' : ''} ${!canAfford ? 'low-funds' : ''}`}
                                            style={{
                                                borderColor: isSelected ? team.color : 'rgba(255,255,255,0.12)',
                                                boxShadow: isSelected ? `0 0 18px ${team.color}55` : 'none',
                                            }}
                                            onClick={() => {
                                                setSelectedTeamId(team.id);
                                                setBidError('');
                                            }}
                                        >
                                            <span className="dot" style={{ background: team.color }} />
                                            <div className="team-chip-info">
                                                <strong>{team.name}</strong>
                                                <small>
                                                    {team.remainingBudget} {config.currency} left
                                                </small>
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        <div className="bid-section">
                            <label>2. Final Winning Bid ({config.currency})</label>
                            <div className="bid-input-row">
                                <input
                                    type="number"
                                    min="0"
                                    value={bidAmount}
                                    onChange={(e) => {
                                        setBidAmount(e.target.value);
                                        setBidError('');
                                    }}
                                />
                                <div className="quick-bids">
                                    {[10, 50, 100, 250].map((val) => (
                                        <button
                                            key={val}
                                            type="button"
                                            className="btn-chip"
                                            onClick={() => handleQuickAdd(val)}
                                        >
                                            +{val}
                                        </button>
                                    ))}
                                    <button
                                        type="button"
                                        className="btn-chip clear"
                                        onClick={() => setBidAmount(0)}
                                    >
                                        Clear
                                    </button>
                                </div>
                            </div>
                        </div>

                        {bidError && <div className="error-banner">{bidError}</div>}

                        <div className="verdict-buttons">
                            <button className="btn-sold btn-lg" onClick={handleConfirmSold}>
                                🔨 SOLD TO {selectedTeam ? selectedTeam.name.toUpperCase() : 'GROUP'}
                            </button>
                            <button className="btn-unsold" onClick={handlePassUnsold}>
                                ⏭ Pass / Unsold
                            </button>
                        </div>
                    </div>
                )}
            </section>

            {/* RIGHT / BOTTOM: LIVE TEAM DASHBOARD */}
            <section className="teams-dashboard">
                <div className="dashboard-header">
                    <h3>Live Team Rosters & Purses</h3>
                    {pool.length > 0 && (
                        <button className="btn-ghost btn-sm" onClick={onFinish}>
                            End Early →
                        </button>
                    )}
                </div>

                <div className="teams-grid">
                    {teams.map((team) => {
                        const pct = Math.max(0, Math.round((team.remainingBudget / team.initialBudget) * 100));
                        return (
                            <div
                                key={team.id}
                                className="team-card glass-panel"
                                style={{ borderTop: `4px solid ${team.color}` }}
                            >
                                <div className="team-card-top">
                                    <div>
                                        <h4>{team.name}</h4>
                                        <span className="captain-tag">👑 {team.captain}</span>
                                    </div>
                                    <div className="purse-badge" style={{ color: team.color }}>
                                        {team.remainingBudget} <small>{config.currency}</small>
                                    </div>
                                </div>

                                <div className="budget-bar">
                                    <div
                                        className="budget-fill"
                                        style={{ width: `${pct}%`, background: team.color }}
                                    />
                                </div>

                                <ul className="roster-list">
                                    {team.members.length === 0 ? (
                                        <li className="empty-roster">No members bought yet</li>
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
                        );
                    })}
                </div>
            </section>
        </div>
    );
}