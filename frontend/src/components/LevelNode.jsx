import React from 'react';
import { motion } from 'framer-motion';
import { Lock, CheckCircle, Zap, ShieldAlert, Activity } from 'lucide-react';

const LevelNode = ({ level, status, onStart }) => {
    const isLocked = status === 'locked';
    const isCompleted = status === 'completed';
    const isAvailable = status === 'available';
    const isBoss = level.is_boss;


    return (
        <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            whileHover={!isLocked ? { scale: 1.1 } : {}}
            onClick={!isLocked ? onStart : undefined}
            className={`group relative w-32 h-32 flex flex-col items-center justify-center cursor-pointer transition-all duration-300
                ${isLocked ? 'opacity-40 grayscale pointer-events-none' : ''}
            `}
        >
            {/* System Gate Orb Effect */}
            <div className="relative w-24 h-24 flex items-center justify-center">
                {/* Outer Rotating Scanners */}
                <motion.div 
                    animate={{ rotate: 360 }}
                    transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                    className={`absolute inset-0 rounded-full border border-t-cyan-400 border-r-transparent border-b-transparent border-l-transparent 
                        ${isLocked ? 'opacity-0' : 'opacity-100'}
                    `}
                />
                <motion.div 
                    animate={{ rotate: -360 }}
                    transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
                    className={`absolute inset-2 rounded-full border border-b-cyan-500/30 border-t-transparent border-r-transparent border-l-transparent
                        ${isLocked ? 'opacity-0' : 'opacity-100'}
                    `}
                />

                {/* Inner Orb Core */}
                <div className={`absolute inset-4 rounded-full flex items-center justify-center transition-all duration-500
                    ${isLocked ? 'bg-gray-950 border border-gray-900 shadow-none' : 'bg-black border border-cyan-400/50 shadow-[0_0_30px_rgba(0,242,255,0.2)]'}
                `}>
                    {!isLocked && (
                        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(0,242,255,0.15),transparent_70%)] animate-pulse" />
                    )}

                    {/* Status Icon with Rank-specific filter */}
                    <div className="relative z-10">
                        {isLocked && <Lock size={20} className="text-gray-800" />}
                        {isCompleted && <CheckCircle size={24} className="text-cyan-400 drop-shadow-[0_0_10px_rgba(0,242,255,0.8)]" />}
                        {isAvailable && !isCompleted && (
                            isBoss ? <ShieldAlert size={28} className="text-red-500 animate-pulse drop-shadow-[0_0_15px_rgba(239,68,68,0.5)]" /> : <Zap size={24} className="text-cyan-400 animate-bounce" />
                        )}
                    </div>
                </div>

                {/* Constant Blue Motes around available nodes */}
                {isAvailable && !isLocked && (
                    <div className="absolute -inset-2 bg-cyan-400/5 blur-xl rounded-full animate-pulse" />
                )}
            </div>

            {/* Labels - Clean System Style */}
            <div className="mt-2 flex flex-col items-center w-full">
                <div className="flex items-center gap-1.5 mb-0.5">
                    <span className="text-[9px] font-black text-cyan-600/50 uppercase tracking-[0.2em] font-['Orbitron']">INSTANCE</span>
                    <span className={`text-sm font-black tracking-tight font-['Orbitron'] ${!isLocked ? 'text-white' : 'text-gray-800'}`}>0{level.level_number}</span>
                </div>

                <div className={`text-[10px] font-bold uppercase tracking-[0.1em] text-center px-2 py-1 transition-all group-hover:text-cyan-400 font-['Inter']
                    ${!isLocked ? 'text-cyan-100/40' : 'text-gray-800'}
                `}>
                    {level.title}
                </div>

                {isBoss && (
                    <motion.div
                        animate={{ opacity: [1, 0.5, 1] }}
                        transition={{ repeat: Infinity, duration: 1 }}
                        className="mt-1 text-[8px] text-red-500 font-black uppercase tracking-[0.3em]"
                    >
                        BOSS_LEVEL_DETECTED
                    </motion.div>
                )}
            </div>
        </motion.div>
    );
};

export default LevelNode;
