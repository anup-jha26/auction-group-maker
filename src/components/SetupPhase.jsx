import React, { useState } from 'react';

const TEAM_COLORS = [
    '#38bdf8', '#a855f7', '#facc15', '#4ade80',
    '#fb7185', '#f97316', '#2dd4bf', '#818cf8',
    '#e879f9', '#fbbf24', '#34d399', '#f43f5e',
];

const getTeamColor = (index) =>
    index < TEAM_COLORS.length
        ? TEAM_COLORS[index]
        : `hsl(${Math.round((index * 137.5) % 360)}, 75%, 60%)`;

const SAMPLE_STUDENTS = [
    'Aarav', 'Diya', 'Rohan', 'Ananya',
    'Kabir', 'Meera', 'Vihaan', 'Ishita',
    'Arjun', 'Sneha', 'Dev', 'Priya',
    'Yash', 'Kavya', 'Siddharth', 'Riya',
];

export default function SetupPhase({ onStartAuction }) {
    const [step, setStep] = useState(1);
    const [budget, setBudget] = useState(1000);
    const [currency, setCurrency] = useState('Pts');
    const [groupCount, setGroupCount] = useState(4);
    const [rawNames, setRawNames] = useState('');
    const [error, setError] = useState('');

    const [students, setStudents] = useState([]);
    const [teamDrafts, setTeamDrafts] = useState([]);

    const enteredCount = [
        ...new Set(
            rawNames
                .split(/[\n,]+/)
                .map((s) => s.trim())
                .filter(Boolean)
        ),
    ].length;

    const loadSample = () => {
        setRawNames(SAMPLE_STUDENTS.join('\n'));
        setError('');
    };

    const handleProceedToCaptains = () => {
        const parsed = rawNames
            .split(/[\n,]+/)
            .map((s) => s.trim())
            .filter(Boolean);

        const unique = [...new Set(parsed)];
        const totalGroups = Number(groupCount);

        if (!totalGroups || totalGroups < 2) {
            setError('Enter at least 2 groups.');
            return;
        }
        if (unique.length < totalGroups + 1) {
            setError(
                `Add at least ${totalGroups + 1} unique students (${totalGroups} captains + players to bid on).`
            );
            return;
        }
        if (budget <= 0) {
            setError('Budget per group must be greater than 0.');
            return;
        }

        setError('');
        setStudents(unique);

        const initialTeams = Array.from({ length: totalGroups }, (_, i) => ({
            id: `team-${i + 1}`,
            name: `Team ${i + 1}`,
            color: getTeamColor(i),
            captain: '',
        }));
        setTeamDrafts(initialTeams);
        setStep(2);
    };

    const handleTeamChange = (index, field, value) => {
        setTeamDrafts((prev) =>
            prev.map((team, i) => (i === index ? { ...team, [field]: value } : team))
        );
    };

    const handleRandomizeCaptains = () => {
        const shuffled = [...students].sort(() => Math.random() - 0.5);
        setTeamDrafts((prev) =>
            prev.map((team, i) => ({ ...team, captain: shuffled[i] }))
        );
        setError('');
    };

    const selectedCaptains = teamDrafts.map((t) => t.captain).filter(Boolean);

    const handleLaunch = () => {
        if (selectedCaptains.length < teamDrafts.length) {
            setError('Please select a captain (1st buyer) for every group.');
            return;
        }

        const configuredTeams = teamDrafts.map((t) => ({
            id: t.id,
            name: t.name.trim() || 'Team',
            color: t.color,
            captain: t.captain,
            initialBudget: Number(budget),
            remainingBudget: Number(budget),
            members: [],
        }));

        const remainingPool = students.filter((s) => !selectedCaptains.includes(s));

        onStartAuction({
            budget: Number(budget),
            currency: currency.trim() || 'Pts',
            configuredTeams,
            remainingPool,
        });
    };

    return (
        <section className="setup-card glass-panel">
            <div className="step-indicator">
                <span className={step === 1 ? 'step active' : 'step done'}>1. Rules & Students</span>
                <span className="step-line" />
                <span className={step === 2 ? 'step active' : 'step'}>2. Teams & Captains</span>
            </div>

            {error && <div className="error-banner">{error}</div>}

            {step === 1 ? (
                <div className="setup-grid">
                    <div className="form-row-3">
                        <div className="form-group">
                            <label>Budget Per Group</label>
                            <input
                                type="number"
                                min="10"
                                step="50"
                                value={budget}
                                onChange={(e) => setBudget(Number(e.target.value))}
                            />
                        </div>

                        <div className="form-group">
                            <label>Currency / Unit</label>
                            <div className="currency-pills">
                                {['Pts', '₹', '$', '🪙'].map((c) => (
                                    <button
                                        key={c}
                                        type="button"
                                        className={currency === c ? 'pill active' : 'pill'}
                                        onClick={() => setCurrency(c)}
                                    >
                                        {c}
                                    </button>
                                ))}
                                <input
                                    type="text"
                                    maxLength="6"
                                    className="currency-custom"
                                    value={currency}
                                    onChange={(e) => setCurrency(e.target.value)}
                                    placeholder="Custom"
                                />
                            </div>
                        </div>

                        <div className="form-group">
                            <label>Total Groups</label>
                            <input
                                type="number"
                                min="2"
                                value={groupCount}
                                onChange={(e) => setGroupCount(e.target.value)}
                                placeholder="Enter total groups"
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <div className="label-row">
                            <label>
                                Student Names ({enteredCount} entered — one per line or comma-separated)
                            </label>
                            <button type="button" className="btn-link" onClick={loadSample}>
                                ⚡ Load Sample Students
                            </button>
                        </div>
                        <textarea
                            rows="8"
                            placeholder="Enter student names here..."
                            value={rawNames}
                            onChange={(e) => setRawNames(e.target.value)}
                        />
                    </div>

                    <div className="setup-footer">
                        <button className="btn-primary btn-lg" onClick={handleProceedToCaptains}>
                            Next: Select Captains →
                        </button>
                    </div>
                </div>
            ) : (
                <div className="captains-stage">
                    <div className="captains-header">
                        <p>
                            Assign the <strong>1st person (Captain)</strong> for each group. Remaining{' '}
                            <strong>{students.length - selectedCaptains.length}</strong> students will enter the
                            live auction pool.
                        </p>
                        <button type="button" className="btn-secondary" onClick={handleRandomizeCaptains}>
                            🎲 Randomize Captains
                        </button>
                    </div>

                    <div className="team-draft-grid">
                        {teamDrafts.map((team, idx) => (
                            <div
                                key={team.id}
                                className="team-draft-card"
                                style={{ borderTop: `4px solid ${team.color}` }}
                            >
                                <div className="form-group">
                                    <label>Group {idx + 1} Name</label>
                                    <input
                                        type="text"
                                        value={team.name}
                                        onChange={(e) => handleTeamChange(idx, 'name', e.target.value)}
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Captain (Buyer)</label>
                                    <select
                                        value={team.captain}
                                        onChange={(e) => handleTeamChange(idx, 'captain', e.target.value)}
                                    >
                                        <option value="">-- Select Captain --</option>
                                        {students.map((student) => {
                                            const takenByOther =
                                                selectedCaptains.includes(student) && team.captain !== student;
                                            return (
                                                <option key={student} value={student} disabled={takenByOther}>
                                                    {student} {takenByOther ? '(Selected)' : ''}
                                                </option>
                                            );
                                        })}
                                    </select>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="setup-footer space-between">
                        <button className="btn-ghost" onClick={() => setStep(1)}>
                            ← Back
                        </button>
                        <button className="btn-primary btn-lg" onClick={handleLaunch}>
                            🚀 Start Live Auction
                        </button>
                    </div>
                </div>
            )}
        </section>
    );
}