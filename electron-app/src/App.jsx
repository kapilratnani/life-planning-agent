import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Terminal, Plus, Play, Calendar as CalIcon, CheckCircle, XCircle, Clock } from 'lucide-react';
import BootstrapWizard from './BootstrapWizard';

const API_URL = 'http://localhost:8000';

function App() {
    const [activeTab, setActiveTab] = useState('dashboard');
    const [goals, setGoals] = useState([]);
    const [profile, setProfile] = useState({});
    const [showNewGoal, setShowNewGoal] = useState(false);
    const [newGoalText, setNewGoalText] = useState('');
    const [proposedPlan, setProposedPlan] = useState(null);
    const [loading, setLoading] = useState(false);
    const [connected, setConnected] = useState(false);
    const [bootstrapComplete, setBootstrapComplete] = useState(null); // null = checking, true/false = status
    const [checkingBootstrap, setCheckingBootstrap] = useState(true);

    useEffect(() => {
        checkBootstrapStatus();
    }, []);

    useEffect(() => {
        if (bootstrapComplete) {
            fetchGoals();
            fetchProfile();
            checkConnection();
        }
    }, [bootstrapComplete]);

    const checkBootstrapStatus = async () => {
        try {
            const res = await axios.get(`${API_URL}/bootstrap/status`);
            setBootstrapComplete(res.data.complete);
            if (res.data.profile) {
                setProfile(res.data.profile);
            }
        } catch (e) {
            console.error('Error checking bootstrap status:', e);
            // Assume not complete if error
            setBootstrapComplete(false);
        } finally {
            setCheckingBootstrap(false);
        }
    };

    const handleBootstrapComplete = () => {
        setBootstrapComplete(true);
        setCheckingBootstrap(false);
    };

    const checkConnection = async () => {
        try {
            const res = await axios.get(`${API_URL}/auth/status`);
            setConnected(res.data.connected);
        } catch (e) {
            console.error(e);
        }
    };

    const handleConnect = async () => {
        setLoading(true);
        try {
            await axios.post(`${API_URL}/auth/connect`);
            checkConnection();
        } catch (e) {
            alert("Connection failed. Check terminal/console.");
        } finally {
            setLoading(false);
        }
    };

    const fetchGoals = async () => {
        try {
            const res = await axios.get(`${API_URL}/goals`);
            setGoals(res.data);
        } catch (e) {
            console.error(e);
        }
    };

    const fetchProfile = async () => {
        try {
            const res = await axios.get(`${API_URL}/profile`);
            setProfile(res.data);
        } catch (e) {
            console.error(e);
        }
    };

    const handlePlanGoal = async () => {
        setLoading(true);
        try {
            const res = await axios.post(`${API_URL}/goals/plan`, { goal: newGoalText });
            setProposedPlan(res.data);
        } catch (e) {
            alert("Error planning goal");
        } finally {
            setLoading(false);
        }
    };

    const handleCommitGoal = async () => {
        setLoading(true);
        try {
            await axios.post(`${API_URL}/goals`, {
                goal: newGoalText,
                plan_details: proposedPlan.plan,
                slots: proposedPlan.slots
            });
            setShowNewGoal(false);
            setNewGoalText('');
            setProposedPlan(null);
            fetchGoals();
        } catch (e) {
            alert("Error saving goal");
        } finally {
            setLoading(false);
        }
    };

    const handleAction = async (id, action) => {
        try {
            await axios.post(`${API_URL}/goals/${id}/action`, { action });
            fetchGoals();
        } catch (e) {
            console.error(e);
        }
    };

    // Show loading while checking bootstrap status
    if (checkingBootstrap) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
                    <p className="text-gray-600">Loading...</p>
                </div>
            </div>
        );
    }

    // Show bootstrap wizard if not complete
    if (!bootstrapComplete) {
        return <BootstrapWizard onComplete={handleBootstrapComplete} />;
    }

    // Show main app
    return (
        <div className="min-h-screen bg-background text-foreground font-sans selection:bg-primary selection:text-primary-foreground flex overflow-hidden">

            {/* Sidebar */}
            <div className="w-64 border-r border-border bg-card/50 backdrop-blur p-4 flex flex-col gap-2 drag-region pt-10">
                <div className="flex items-center gap-2 px-2 py-4 mb-6">
                    <div className="w-8 h-8 rounded bg-primary flex items-center justify-center text-primary-foreground font-bold">
                        <Terminal size={18} />
                    </div>
                    <span className="font-bold text-lg tracking-tight">LifeOS</span>
                </div>

                <NavItem icon={<CalIcon size={18} />} label="Dashboard" active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} />
                <NavItem icon={<CheckCircle size={18} />} label="Goals" active={activeTab === 'goals'} onClick={() => setActiveTab('goals')} />

                <div className="mt-auto space-y-4">
                    {!connected && (
                        <button onClick={handleConnect} disabled={loading} className="w-full bg-blue-600 hover:bg-blue-700 text-white text-xs py-2 rounded-md font-medium transition">
                            {loading ? 'Connecting...' : 'Connect Calendar'}
                        </button>
                    )}
                    <div className="bg-secondary/50 rounded-lg p-3 text-sm">
                        <p className="font-medium text-secondary-foreground">Logged in as</p>
                        <p className="text-muted-foreground truncate">{profile.name || "User"}</p>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 overflow-auto bg-gradient-to-br from-background to-secondary/10 p-8 pt-12">

                {activeTab === 'dashboard' && (
                    <div className="max-w-4xl mx-auto space-y-8">
                        <div className="flex justify-between items-end">
                            <div>
                                <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
                                <p className="text-muted-foreground">Your daily overview and active missions.</p>
                            </div>
                            <button
                                onClick={() => setShowNewGoal(true)}
                                className="bg-primary text-primary-foreground hover:opacity-90 transition px-4 py-2 rounded-md font-medium flex items-center gap-2 shadow-lg shadow-primary/20">
                                <Plus size={18} /> New Goal
                            </button>
                        </div>

                        {!connected && (
                            <div className="bg-yellow-500/10 border border-yellow-500/20 text-yellow-500 p-4 rounded-lg flex items-center justify-between">
                                <span className="text-sm font-medium">Google Calendar is not connected. Scheduling will be simulated.</span>
                                <button onClick={handleConnect} className="text-sm underline hover:text-yellow-400">Connect Now</button>
                            </div>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Active Goals Card */}
                            <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
                                <h2 className="font-semibold text-lg mb-4 flex items-center gap-2">
                                    <Play size={18} className="text-blue-400" /> Active Goals
                                </h2>
                                <div className="space-y-3">
                                    {goals.filter(g => g.status === 'active').map(goal => (
                                        <div key={goal.id} className="group flex justify-between items-center p-3 rounded-lg bg-secondary/30 hover:bg-secondary/50 transition border border-transparent hover:border-border/50">
                                            <div>
                                                <p className="font-medium">{goal.title}</p>
                                                <p className="text-xs text-muted-foreground capitalize">{goal.status}</p>
                                            </div>
                                            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition">
                                                <button onClick={() => handleAction(goal.id, 'done')} className="p-1.5 hover:bg-green-500/10 text-green-500 rounded"><CheckCircle size={14} /></button>
                                                <button onClick={() => handleAction(goal.id, 'postpone')} className="p-1.5 hover:bg-yellow-500/10 text-yellow-500 rounded"><Clock size={14} /></button>
                                                <button onClick={() => handleAction(goal.id, 'drop')} className="p-1.5 hover:bg-red-500/10 text-red-500 rounded"><XCircle size={14} /></button>
                                            </div>
                                        </div>
                                    ))}
                                    {goals.filter(g => g.status === 'active').length === 0 && (
                                        <p className="text-sm text-muted-foreground italic">No active goals. Start one!</p>
                                    )}
                                </div>
                            </div>

                            {/* Stats / upcoming (Placeholder) */}
                            <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
                                <h2 className="font-semibold text-lg mb-4 flex items-center gap-2">
                                    <CalIcon size={18} className="text-purple-400" /> Upcoming
                                </h2>
                                <div className="flex flex-col gap-4">
                                    <div className={`h-24 rounded-lg border border-dashed border-border flex items-center justify-center text-sm ${connected ? 'text-green-500 bg-green-500/5' : 'text-muted-foreground'}`}>
                                        {connected ? 'Calendar Synced' : 'Calendar Not Connected'}
                                    </div>
                                    <div className="text-xs text-muted-foreground">
                                        Your schedule is automatically managed based on your goals.
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'goals' && (
                    <div className="max-w-4xl mx-auto space-y-8">
                        <h1 className="text-3xl font-bold tracking-tight">All Goals</h1>
                        <div className="space-y-2">
                            {goals.map(goal => (
                                <div key={goal.id} className="flex justify-between items-center p-4 rounded-lg bg-card border border-border">
                                    <div>
                                        <p className="font-medium">{goal.title}</p>
                                        <span className={`text-xs px-2 py-0.5 rounded-full ${goal.status === 'active' ? 'bg-blue-500/10 text-blue-500' :
                                            goal.status === 'completed' ? 'bg-green-500/10 text-green-500' :
                                                'bg-secondary text-muted-foreground'
                                            }`}>
                                            {goal.status}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* New Goal Modal */}
            {showNewGoal && (
                <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-card border border-border rounded-xl shadow-2xl w-full max-w-lg p-6 space-y-4 animate-in fade-in zoom-in-95 duration-200">
                        <h2 className="text-xl font-bold">New Mission</h2>

                        {!proposedPlan ? (
                            <>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">What do you want to achieve?</label>
                                    <input
                                        autoFocus
                                        className="w-full bg-secondary/50 border border-border rounded-md px-3 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                                        placeholder="e.g. Learn Rust, Read Moby Dick..."
                                        value={newGoalText}
                                        onChange={e => setNewGoalText(e.target.value)}
                                        onKeyDown={e => e.key === 'Enter' && handlePlanGoal()}
                                    />
                                </div>
                                <div className="flex justify-end gap-2 pt-2">
                                    <button onClick={() => setShowNewGoal(false)} className="px-4 py-2 text-sm font-medium hover:bg-secondary rounded-md">Cancel</button>
                                    <button onClick={handlePlanGoal} disabled={!newGoalText || loading} className="bg-primary text-primary-foreground px-4 py-2 rounded-md text-sm font-medium hover:opacity-90 disabled:opacity-50">
                                        {loading ? 'Analyzing...' : 'Plan Schedule'}
                                    </button>
                                </div>
                            </>
                        ) : (
                            <div className="space-y-4">
                                <div className="p-4 bg-secondary/30 rounded-lg text-sm space-y-2">
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">Strategy:</span>
                                        <span className="font-medium">{proposedPlan.plan.sessions_per_week} sessions / week</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">Duration:</span>
                                        <span className="font-medium">{proposedPlan.plan.session_duration_minutes} mins</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">Target:</span>
                                        <span className="font-medium">{proposedPlan.plan.total_weeks_estimate} weeks</span>
                                    </div>
                                </div>

                                <div>
                                    <h3 className="text-sm font-medium mb-2">Proposed Slots (Next Few):</h3>
                                    <div className="flex flex-wrap gap-2">
                                        {proposedPlan.slots.slice(0, 4).map((slot, i) => {
                                            const date = new Date(slot[0]);
                                            return (
                                                <div key={i} className="text-xs bg-secondary/50 border border-border px-2 py-1 rounded">
                                                    {date.toLocaleDateString()} {date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </div>
                                            )
                                        })}
                                    </div>
                                </div>

                                <div className="flex justify-end gap-2 pt-2">
                                    <button onClick={() => setProposedPlan(null)} className="px-4 py-2 text-sm font-medium hover:bg-secondary rounded-md">Back</button>
                                    <button onClick={handleCommitGoal} disabled={loading} className="bg-primary text-primary-foreground px-4 py-2 rounded-md text-sm font-medium hover:opacity-90 disabled:opacity-50">
                                        {loading ? 'Scheduling...' : 'Accept & Schedule'}
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

function NavItem({ icon, label, active, onClick }) {
    return (
        <button
            onClick={onClick}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${active
                ? 'bg-secondary text-foreground'
                : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50'
                }`}>
            {icon}
            {label}
        </button>
    );
}

export default App;
