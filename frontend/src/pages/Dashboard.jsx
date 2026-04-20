import React, { useEffect, useState, useRef } from 'react';
import Navbar from '../components/Navbar';
import LevelNode from '../components/LevelNode';
import { gameApi, examApi } from '../services/api';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Sword, Map, ShieldAlert, Book, ChevronRight, Lock, Timer, Info, ScrollText, Flame, Skull, User, Zap, Coins, Activity } from 'lucide-react';
import SceneryManager from '../components/SceneryManager';

const Dashboard = () => {
    const [courses, setCourses] = useState([]);
    const [activeCourseId, setActiveCourseId] = useState(null);
    const [levels, setLevels] = useState([]);
    const [unlockedLevelIds, setUnlockedLevelIds] = useState([]);
    const [completedSessions, setCompletedSessions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('All');
    const [isCelebrating, setIsCelebrating] = useState(false);
    const prevUnlockedCount = useRef(0);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [courseResp, historyResp] = await Promise.all([
                    gameApi.getCourses(),
                    gameApi.getHistory()
                ]);

                setCourses(courseResp.data);
                setCompletedSessions(historyResp.data);

                if (courseResp.data.length > 0) {
                    setActiveCourseId(courseResp.data[0].id);
                }
            } catch (err) {
                console.error("Dashboard Data Failure:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    useEffect(() => {
        if (activeCourseId) {
            fetchLevels(activeCourseId);
        }
    }, [activeCourseId]);

    const fetchLevels = async (courseId) => {
        try {
            const [levelResp, unlockedResp] = await Promise.all([
                gameApi.getLevels(courseId),
                gameApi.getUnlockedLevels()
            ]);
            const unlockedIds = unlockedResp.data.map(l => l.id);
            setLevels(levelResp.data);
            setUnlockedLevelIds(unlockedIds);

            if (prevUnlockedCount.current > 0 && unlockedIds.length > prevUnlockedCount.current) {
                setIsCelebrating(true);
                setTimeout(() => setIsCelebrating(false), 5000);
            }
            prevUnlockedCount.current = unlockedIds.length;
        } catch (err) {
            console.error("Level Fetch Failure:", err);
        }
    };

    const handleStartExam = async (levelId) => {
        try {
            const resp = await examApi.startExam(levelId);
            navigate(`/battle/${resp.data.session_id}`);
        } catch (err) {
            alert(err.response?.data?.detail || "System Error");
        }
    };

    const getLevelStatus = (levelId, levelNumber) => {
        const completed = completedSessions.find(s => s.level_id === levelId && s.total_score >= (levels.find(l => l.id === levelId)?.passing_score || 0));
        if (completed) return 'completed';
        if (levelNumber === 1 || unlockedLevelIds.includes(levelId)) return 'available';
        return 'locked';
    };

    const getRank = (lvlNum) => {
        if (lvlNum <= 1) return 'E';
        if (lvlNum <= 2) return 'D';
        if (lvlNum <= 4) return 'C';
        if (lvlNum <= 5) return 'B';
        if (lvlNum <= 6) return 'A';
        return 'S';
    };

    const getPlayerRank = () => {
        const completedCount = completedSessions.filter(s => s.status === 'completed' && s.total_score >= 60).length;
        if (completedCount >= 30) return 'S';
        if (completedCount >= 20) return 'A';
        if (completedCount >= 10) return 'B';
        if (completedCount >= 5) return 'C';
        if (completedCount >= 2) return 'D';
        return 'E';
    };

    const categories = ['All', ...new Set(courses.map(c => c.category))];
    const filteredCourses = filter === 'All' ? courses : courses.filter(c => c.category === filter);

    if (loading) return (
        <div className="h-screen bg-black flex flex-col items-center justify-center font-['Orbitron'] text-cyan-400 gap-4">
            <Zap className="animate-spin text-cyan-400 w-12 h-12" />
            <span className="tracking-[0.5em] text-sm animate-pulse">CONNECTING TO THE SYSTEM...</span>
        </div>
    );

    return (
        <div className="min-h-screen pb-20 relative bg-black font-['Inter']">
            {/* System Particle Overlay */}
            <div className="fixed inset-0 pointer-events-none opacity-30 z-0">
                <div className="system-ripple" />
                <div className="cinematic-vignette" />
            </div>

            <Navbar />

            <div className="max-w-[1600px] mx-auto px-10 py-10 relative z-10 flex flex-col lg:flex-row gap-10">

                {/* 1. PLAYER STATUS PANEL (SIDEBAR) */}
                <div className="lg:w-80 flex-shrink-0">
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="system-window p-8 border-cyan-500/10 sticky top-24"
                    >
                        <div className="flex flex-col items-center mb-8 border-b border-cyan-900/20 pb-8 text-center">
                            <div className={`w-28 h-28 flex items-center justify-center border-2 border-cyan-400/50 relative mb-4 glow-rank-${getPlayerRank()}`}>
                                <div className="absolute inset-1 border border-cyan-400/20" />
                                <span className="text-6xl font-black font-['Orbitron'] text-white drop-shadow-[0_0_15px_var(--system-blue)]">{getPlayerRank()}</span>
                            </div>
                            <h3 className="system-header text-xl mb-1 tracking-[0.3em]">PLAYER STATUS</h3>
                            <p className="text-[10px] text-cyan-600/60 tracking-[0.5em] uppercase font-bold">Authenticated S-Rank Soul</p>
                        </div>

                        <div className="space-y-8">
                            <div>
                                <div className="flex justify-between items-center text-[10px] uppercase tracking-[0.2em] text-cyan-400/50 mb-3 font-bold">
                                    <div className="flex items-center gap-2"><Activity size={12} /> <span>Combat Level</span></div>
                                    <span className="text-white">{completedSessions.length + 1}</span>
                                </div>
                                <div className="h-1 bg-cyan-950/50 rounded-full overflow-hidden">
                                    <div className="h-full bg-cyan-400" style={{ width: `${((completedSessions.length % 10) / 10) * 100}%` }} />
                                </div>
                            </div>
                            
                            <div className="flex justify-between items-center text-[10px] uppercase tracking-[0.2em] text-cyan-400/50 font-bold">
                                <div className="flex items-center gap-2"><Zap size={12} /> <span>Shadow Points</span></div>
                                <span className="text-cyan-400 font-bold">{completedSessions.length * 100} SP</span>
                            </div>
                        </div>

                        <div className="mt-12 pt-8 border-t border-cyan-900/20">
                            <h4 className="text-[9px] text-cyan-800 font-black uppercase tracking-[0.4em] mb-6">QUEST_LOG_SNAPSHOT</h4>
                            <div className="space-y-4 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
                                {completedSessions.slice(-3).reverse().map((s, i) => (
                                    <div key={i} className="text-[10px] font-mono text-cyan-100/30 border-l-2 border-cyan-500/20 pl-4 py-2 bg-white/5">
                                        <div className="text-cyan-400/60 mb-1">RAID_ID_{s.id.slice(-4)}</div>
                                        <div className="uppercase tracking-tighter">Instance Cleared Successfully</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </motion.div>
                </div>

                {/* 2. MAIN CONTENT AREA */}
                <div className="flex-grow flex flex-col gap-10">

                    {/* QUEST LOG (DUNGEON MAP) */}
                    {activeCourseId && (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="system-window p-8 border-cyan-500/20"
                        >
                            <div className="flex items-center justify-between mb-8 pb-4 border-b border-cyan-900/30">
                                <div className="flex items-center gap-4">
                                    <Zap className="text-cyan-400 animate-pulse" size={24} />
                                    <h2 className="system-header text-2xl">ACTIVE QUEST LOG</h2>
                                </div>
                                <div className="flex items-center gap-2 px-4 py-1 bg-cyan-950/40 border border-cyan-900 rounded-full text-[10px] text-cyan-400 font-bold tracking-[0.2em]">
                                    <Activity size={12} />
                                    <span>INSTANCES: {levels.length}</span>
                                </div>
                            </div>

                            <div className="relative">
                                <div className="overflow-x-auto pb-10 hide-scrollbar">
                                    <div className="flex gap-12 min-w-max px-10 py-4 items-center">
                                        {levels
                                            .sort((a, b) => a.level_number - b.level_number)
                                            .map((level, idx) => (
                                                <div key={level.id} className="flex items-center group relative">
                                                    {/* Rank Marker Above Node */}
                                                    <div className="absolute -top-10 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-all">
                                                        <div className={`rank-badge rank-${getRank(level.level_number)} scale-75`}>Rank {getRank(level.level_number)}</div>
                                                    </div>

                                                    <LevelNode
                                                        level={level}
                                                        status={getLevelStatus(level.id, level.level_number)}
                                                        onStart={() => handleStartExam(level.id)}
                                                    />
                                                    {idx < levels.length - 1 && (
                                                        <div className={`w-32 h-[2px] mt-20 relative
                                                            ${getLevelStatus(levels[idx + 1].id, levels[idx + 1].level_number) === 'locked' ? 'bg-cyan-950/50' : 'bg-cyan-500/50 shadow-[0_0_10px_var(--system-blue)]'}
                                                        `}>
                                                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-cyan-400/20 to-transparent animate-pulse" />
                                                        </div>
                                                    )}
                                                </div>
                                            ))}
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    )}

                    {/* DUNGEON SECTORS (COURSE GRID) */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {filteredCourses.map(course => (
                            <motion.div
                                key={course.id}
                                whileHover={{ scale: 1.02 }}
                                onClick={() => setActiveCourseId(course.id)}
                                className={`system-window p-6 cursor-pointer transition-all flex items-center justify-between
                                    ${activeCourseId === course.id ? 'border-cyan-400 bg-cyan-950/20' : 'border-cyan-950/20 hover:border-cyan-900 opacity-60 hover:opacity-100'}
                                `}
                            >
                                <div className="flex items-center gap-6">
                                    <div className={`w-12 h-12 flex items-center justify-center border ${activeCourseId === course.id ? 'border-cyan-400 bg-cyan-950/40 text-cyan-400' : 'border-cyan-900/30 text-cyan-900 text-cyan-900 font-bold'}`}>
                                        <Book size={20} />
                                    </div>
                                    <div>
                                        <h3 className="system-header text-sm mb-1">{course.title}</h3>
                                        <div className="flex items-center gap-2">
                                            <span className="text-[9px] text-cyan-700 font-bold uppercase tracking-widest">{course.category} Instance</span>
                                        </div>
                                    </div>
                                </div>
                                <ChevronRight size={16} className={activeCourseId === course.id ? 'text-cyan-400' : 'text-cyan-900'} />
                            </motion.div>
                        ))}
                    </div>
                </div>
            </div>

            {/* LEVEL UP CELEBRATION */}
            <AnimatePresence>
                {isCelebrating && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-xl pointer-events-none"
                    >
                        <div className="text-center relative">
                            <motion.div
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ type: "spring", damping: 10 }}
                                className="mb-10"
                            >
                                <h1 className="system-header text-9xl tracking-[0.5em] text-white">LEVEL UP</h1>
                                <div className="h-1 w-full bg-cyan-400 shadow-[0_0_20px_var(--system-blue)] mt-4" />
                            </motion.div>
                            <p className="system-header text-cyan-400 text-2xl tracking-[0.2em] animate-pulse">RANK AUTHORIZATION INCREASED</p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default Dashboard;
