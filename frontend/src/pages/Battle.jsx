import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { examApi } from '../services/api';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Activity, ShieldAlert, Crosshair, Zap, ChevronRight, Terminal, Sword, ScrollText, Timer, Skull, Cpu, Target } from 'lucide-react';
import SceneryManager from '../components/SceneryManager';

const Battle = () => {
    const { sessionId } = useParams();
    const navigate = useNavigate();
    const [questions, setQuestions] = useState([]);
    const [currentQIndex, setCurrentQIndex] = useState(0);
    const [timer, setTimer] = useState(0);

    const [playerHp, setPlayerHp] = useState(100);
    const [enemyHp, setEnemyHp] = useState(100);
    const [playerMaxHp, setPlayerMaxHp] = useState(100);
    const [enemyMaxHp, setEnemyMaxHp] = useState(100);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [combatLog, setCombatLog] = useState([]);
    const [result, setResult] = useState(null);
    const [selectedOption, setSelectedOption] = useState(null);
    const [isProcessing, setIsProcessing] = useState(false);

    const chatEndRef = useRef(null);

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [combatLog]);

    useEffect(() => {
        const initExam = async () => {
            try {
                const resp = await examApi.getQuestions(sessionId);
                const { questions: questionList, level: levelInfo } = resp.data;
                setQuestions(questionList);

                const enemyHealth = (questionList?.length || 0) * 20;
                setEnemyHp(enemyHealth);
                setEnemyMaxHp(enemyHealth || 1);
                setPlayerHp(100);
                setPlayerMaxHp(100);
                setTimer((questionList?.length || 0) * 90);

                setCombatLog(prev => [...prev, { type: 'system', msg: `[SYSTEM]: RAID_INSTANCE_INITIALIZED: ${levelInfo.title}` }]);
                setTimeout(() => setCombatLog(prev => [...prev, { type: 'enemy', msg: '[WARNING]: High-rank monster detected in the vicinity.' }]), 1000);

            } catch (err) {
                setError(err.response?.data?.detail || "System Error: Failed to synchronize with Raid Instance.");
            } finally {
                setLoading(false);
            }
        };

        const interval = setInterval(() => {
            setTimer(prev => {
                if (prev <= 1 && !result) {
                    finalizeBattle();
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        initExam();
        return () => clearInterval(interval);
    }, [sessionId]);

    const finalizeBattle = async () => {
        if (isProcessing) return;
        setIsProcessing(true);
        try {
            const resp = await examApi.completeExam(sessionId);
            setResult(resp.data);
        } catch (err) {
            console.error(err);
        } finally {
            setIsProcessing(false);
        }
    };

    const handleOptionSelect = async (option) => {
        if (isProcessing || result) return;
        setIsProcessing(true);
        setSelectedOption(option);

        try {
            const currentQ = questions[currentQIndex];
            const resp = await examApi.submitAnswer(sessionId, {
                question_id: currentQ.id,
                selected_option: option,
                time_taken_seconds: 15
            });

            const isCorrect = resp.data.correct;

            if (isCorrect) {
                setEnemyHp(prev => Math.max(0, prev - 20));
                setCombatLog(prev => [
                    ...prev,
                    { type: 'player', msg: `[CRITICAL HIT]: Monster vitality decreased by 20 units.` }
                ]);
            } else {
                setPlayerHp(prev => Math.max(0, prev - 15));
                setCombatLog(prev => [
                    ...prev,
                    { type: 'enemy', msg: '[SYSTEM ALERT]: Damage taken! Player HP reduced.' }
                ]);
            }

            setTimeout(() => {
                if (playerHp - (isCorrect ? 0 : 15) <= 0) {
                    finalizeBattle();
                } else if (currentQIndex < questions.length - 1) {
                    setCurrentQIndex(prev => prev + 1);
                    setSelectedOption(null);
                    setIsProcessing(false);
                } else {
                    finalizeBattle();
                }
            }, 1000);

        } catch (err) {
            console.error(err);
            setIsProcessing(false);
        }
    };

    if (loading) return (
        <div className="h-screen bg-black flex flex-col items-center justify-center font-['Orbitron'] text-cyan-400 gap-4">
            <Cpu className="animate-spin text-cyan-400 w-12 h-12" />
            <span className="tracking-[0.5em] text-sm animate-pulse">SYNCHRONIZING RAID INSTANCE...</span>
        </div>
    );

    if (error) return (
        <div className="h-screen bg-black flex flex-col items-center justify-center font-['Orbitron'] text-red-500 gap-4">
            <ShieldAlert size={48} />
            <span className="tracking-widest uppercase text-center max-w-md">{error}</span>
            <button onClick={() => navigate('/dashboard')} className="btn-system mt-8">Return to Dashboard</button>
        </div>
    );

    const currentQ = questions[currentQIndex];

    return (
        <div className="min-h-screen bg-black text-white font-['Inter'] flex flex-col items-center relative overflow-hidden py-10 px-6">
            {/* System Background Effect */}
            <div className="fixed inset-0 pointer-events-none opacity-20">
                <div className="system-ripple" />
                <div className="cinematic-vignette" />
                <div className="glitch-overlay opacity-10" />
            </div>

            <SceneryManager />

            {/* RAID RESULT MODAL */}
            <AnimatePresence>
                {result && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-xl p-4"
                    >
                        <div className={`system-window p-12 max-w-4xl text-center w-full border-2 ${result.passed ? 'border-cyan-400 shadow-[0_0_50px_rgba(0,242,255,0.3)]' : 'border-red-600 bg-red-950/10 shadow-[0_0_50px_rgba(255,0,0,0.2)]'}`}>
                            {result.passed ? (
                                <div className="mb-8">
                                    <motion.h1
                                        initial={{ scale: 0.5, opacity: 0 }}
                                        animate={{ scale: 1, opacity: 1 }}
                                        className="system-header text-9xl text-white tracking-[0.5em]"
                                    >
                                        LEVEL UP
                                    </motion.h1>
                                    <div className="h-1 w-full bg-cyan-400 mt-4 shadow-[0_0_20px_var(--system-blue)]" />
                                </div>
                            ) : (
                                <div className="mb-8">
                                    <h1 className="system-header text-9xl text-red-600 tracking-[0.5em]">FAILED</h1>
                                    <div className="h-1 w-full bg-red-600 mt-4 shadow-[0_0_20px_rgba(255,0,0,0.5)]" />
                                </div>
                            )}

                            <p className="text-cyan-400/70 tracking-[0.8em] uppercase text-xs mb-12 font-bold font-['Orbitron']">
                                {result.passed ? 'QUEST OBJECTIVE COMPLETE' : 'RAID TERMINATED BY SYSTEM'}
                            </p>

                            <button onClick={() => navigate('/dashboard')} className="btn-system px-20 py-5 text-lg">
                                Return to Quest Log
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <div className="w-full max-w-[1400px] grid grid-cols-1 lg:grid-cols-12 gap-10 relative z-10">

                {/* LEFT: MONSTER INTEL */}
                <div className="lg:col-span-3">
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="system-window p-6 border-cyan-500/20"
                    >
                        <div className="flex justify-between items-center mb-6 border-b border-cyan-900 pb-4">
                            <span className="system-header text-sm">TARGET INTEL</span>
                            <Target className="text-red-500" size={20} />
                        </div>

                        <div className={`flex items-center justify-center py-10 transition-all relative group ${enemyHp <= 0 ? 'opacity-0 scale-50' : 'user-dragon-cinematic'}`}>
                            <div className="absolute inset-x-0 top-0 h-1 bg-cyan-400/20 animate-scanline z-10" />
                            <img src="/assets/user_dragon.png" className="w-56 filter drop-shadow-[0_0_40px_rgba(0,242,255,0.2)] grayscale-[0.5]" alt="Monster" />
                            <div className="absolute inset-0 bg-cyan-400/5 mix-blend-overlay group-hover:bg-cyan-400/10 transition-colors" />
                        </div>

                        <div className="space-y-4">
                            <div className="flex justify-between text-[10px] font-black uppercase text-cyan-500 tracking-widest font-['Orbitron']">
                                <span>MONSTER_VITALITY</span>
                                <span className="text-red-500">{enemyHp} / {enemyMaxHp}</span>
                            </div>
                            <div className="h-1.5 bg-black border border-cyan-900/30 overflow-hidden">
                                <motion.div
                                    initial={{ width: '100%' }}
                                    animate={{ width: `${(enemyHp / enemyMaxHp) * 100}%` }}
                                    className="h-full bg-red-600 shadow-[0_0_15px_rgba(255,0,0,0.5)]"
                                />
                            </div>
                        </div>
                    </motion.div>
                </div>

                {/* CENTER: QUEST CHALLENGE */}
                <div className="lg:col-span-6 flex flex-col gap-8">
                    {/* PLAYER STATUS OVERLAY */}
                    <div className="grid grid-cols-2 gap-6">
                        <div className="system-window p-5 border-cyan-500/30">
                            <div className="flex justify-between items-center mb-3">
                                <span className="system-header text-[10px] text-cyan-500">PLAYER STATUS</span>
                                <Activity className="text-cyan-400" size={14} />
                            </div>
                            <div className="h-3 bg-cyan-950/30 border border-cyan-900/30">
                                <motion.div
                                    initial={{ width: '100%' }}
                                    animate={{ width: `${(playerHp / playerMaxHp) * 100}%` }}
                                    className="h-full bg-cyan-400 shadow-[0_0_15px_var(--system-blue)]"
                                />
                            </div>
                        </div>

                        <div className="system-window p-5 border-cyan-500/30 bg-cyan-950/10">
                            <div className="flex justify-between items-center mb-1">
                                <span className="system-header text-[10px] text-cyan-500">TIME LIMIT</span>
                                <Timer className="text-cyan-400" size={14} />
                            </div>
                            <div className="text-3xl font-black text-white font-['Orbitron'] text-center tracking-widest">
                                {Math.floor(timer / 60)}:{(timer % 60).toString().padStart(2, '0')}
                            </div>
                        </div>
                    </div>

                    {/* THE CHALLENGE WINDOW */}
                    {!result && currentQ && (
                        <motion.div
                            key={currentQ.id}
                            initial={{ y: 20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            className="system-window p-10 flex-grow min-h-[500px] flex flex-col"
                        >
                            <div className="flex justify-between items-center mb-8 pb-6 border-b border-cyan-900/30">
                                <div className="flex items-center gap-3">
                                    <div className="rank-badge rank-C scale-75 text-[10px]">RANK {currentQ.skill_category?.charAt(0) || 'C'}</div>
                                    <span className="system-header text-sm">QUEST CHALLENGE {currentQIndex + 1}</span>
                                </div>
                                <span className="text-[10px] text-cyan-700 font-bold uppercase tracking-[0.3em]">INSTANCE_SYNC_ON</span>
                            </div>

                            <h2 className="text-2xl font-light text-cyan-100 mb-12 leading-relaxed tracking-wide">
                                {currentQ.question_text}
                            </h2>

                            <div className="space-y-4 mt-auto">
                                {['option_a', 'option_b', 'option_c', 'option_d'].map((optKey, idx) => {
                                    const label = String.fromCharCode(65 + idx);
                                    const isSelected = selectedOption === optKey;
                                    return (
                                        <button
                                            key={optKey}
                                            disabled={isProcessing}
                                            onClick={() => handleOptionSelect(optKey)}
                                            className={`w-full text-left p-6 flex items-center gap-6 transition-all group border
                                                ${isSelected ? 'bg-cyan-500/20 border-cyan-400 shadow-[0_0_20px_rgba(0,242,255,0.1)]' : 'bg-black/40 border-cyan-900/30 hover:border-cyan-400'}
                                            `}
                                        >
                                            <span className={`font-['Orbitron'] text-sm font-black ${isSelected ? 'text-cyan-400' : 'text-cyan-900'}`}>{label}</span>
                                            <span className={`text-[15px] tracking-wide ${isSelected ? 'text-white' : 'text-cyan-100/60'}`}>{currentQ[optKey]}</span>
                                        </button>
                                    );
                                })}
                            </div>
                        </motion.div>
                    )}
                </div>

                {/* RIGHT: SYSTEM LOGS */}
                <div className="lg:col-span-3">
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="system-window p-6 border-cyan-500/20 h-full max-h-[700px] flex flex-col"
                    >
                        <div className="flex items-center gap-3 mb-6 border-b border-cyan-900 pb-4">
                            <Terminal size={18} className="text-cyan-600" />
                            <span className="system-header text-[10px]">COMBAT LOGS</span>
                        </div>
                        <div className="flex-grow space-y-4 overflow-y-auto pr-2 custom-scrollbar">
                            {combatLog.slice().reverse().map((log, i) => (
                                <div key={i} className={`p-4 border-l-2 text-[10px] font-mono leading-relaxed bg-black/20
                                    ${log.type === 'player' ? 'border-cyan-400 text-cyan-400' : log.type === 'enemy' ? 'border-red-500 text-red-400' : 'border-gray-700 text-gray-500'}
                                `}>
                                    {log.msg}
                                </div>
                            ))}
                        </div>
                    </motion.div>
                </div>

            </div>
        </div>
    );
};

export default Battle;
