import React from 'react';
import { motion } from 'framer-motion';
import { Sword, Crown, Scroll, Shield, Flame, ArrowLeft, Download, ExternalLink } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const CertificatePreview = () => {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-black p-12 flex flex-col items-center justify-center relative overflow-hidden font-['Inter']">
            {/* System Overlays */}
            <div className="fixed inset-0 pointer-events-none z-0">
                <div className="system-ripple opacity-20" />
                <div className="cinematic-vignette" />
                <div className="glitch-overlay opacity-5" />
            </div>

            {/* Header Controls */}
            <div className="fixed top-12 left-12 z-50 flex gap-4">
                <button onClick={() => navigate('/dashboard')} className="btn-system px-6 text-xs font-black tracking-widest">
                    <ArrowLeft size={14} className="mr-2" /> EXIT_TO_DASHBOARD
                </button>
            </div>

            <div className="fixed top-12 right-12 z-50 flex gap-4">
                <button className="btn-system !border-cyan-400/20 text-cyan-400/60 text-[10px] font-black tracking-widest px-4">
                    <Download size={14} className="mr-2" /> ENCRYPT_AND_EXTRACT
                </button>
            </div>

            {/* Certificate Body (Holographic Assignment) */}
            <motion.div
                initial={{ scale: 0.95, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                className="relative w-full max-w-5xl aspect-[1.4/1] system-window border-2 border-cyan-400/30 p-1 flex flex-col shadow-[0_0_100px_rgba(0,242,255,0.1)]"
            >
                <div className="flex-grow border border-cyan-400/10 p-16 flex flex-col justify-between relative overflow-hidden">
                    {/* Scanline Background */}
                    <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.1)_50%),linear-gradient(90deg,rgba(0,242,255,0.02),rgba(0,0,0,0),rgba(0,242,255,0.02))] z-1 opacity-20" />
                    
                    {/* Background Logo */}
                    <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] grayscale pointer-events-none">
                        <Zap size={600} className="text-cyan-400" />
                    </div>

                    {/* Corner accents */}
                    <div className="absolute top-0 left-0 w-24 h-24 border-t-2 border-l-2 border-cyan-400/40" />
                    <div className="absolute top-0 right-0 w-24 h-24 border-t-2 border-r-2 border-cyan-400/40" />
                    <div className="absolute bottom-0 left-0 w-24 h-24 border-b-2 border-l-2 border-cyan-400/40" />
                    <div className="absolute bottom-0 right-0 w-24 h-24 border-b-2 border-r-2 border-cyan-400/40" />

                    {/* Top Content */}
                    <div className="text-center relative z-10">
                        <div className="flex justify-center items-center gap-10 mb-10">
                            <div className="h-[1px] w-20 bg-cyan-900" />
                            <h1 className="text-[10px] uppercase font-black tracking-[1em] text-cyan-600">Official System Assignment</h1>
                            <div className="h-[1px] w-20 bg-cyan-900" />
                        </div>
                        <h2 className="text-7xl font-black tracking-[0.2em] text-white font-['Orbitron'] mb-4 drop-shadow-[0_0_15px_rgba(255,255,255,0.3)]">RANK ASSIGNMENT</h2>
                        <div className="inline-block px-10 py-2 bg-cyan-400/10 border border-cyan-400/20 text-cyan-400 text-xs font-black tracking-[0.5em] uppercase">
                            Verification Complete
                        </div>
                    </div>

                    {/* Middle Content */}
                    <div className="text-center relative z-10 px-24 mt-10">
                        <p className="text-[10px] text-cyan-700 font-black uppercase tracking-[0.4em] mb-8">This is to certify that Player</p>
                        <h3 className="text-6xl font-black text-white mb-8 tracking-[0.1em] font-['Orbitron']">TACTICAL_AGENT_001</h3>
                        <p className="text-lg text-cyan-100/60 uppercase leading-relaxed tracking-widest font-light">
                            Has achieved an exceptional <span className="text-cyan-400 font-black">94.8% CLEAR_RATE</span> in the
                            <span className="text-white font-bold ml-2">S-LEVEL RAID INSTANCE</span>. By decree of the System,
                            the individual is hereby granted the title of <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-600 font-black">SHADOW MONARCH</span>.
                        </p>
                    </div>

                    {/* Bottom Metadata */}
                    <div className="flex justify-between items-end relative z-10 w-full mt-12 pb-4">
                        <div className="text-left space-y-6">
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-cyan-400/5 border border-cyan-400/10">
                                    <Shield size={24} className="text-cyan-600" />
                                </div>
                                <div>
                                    <p className="text-[8px] text-cyan-800 uppercase font-black tracking-widest mb-1">System Hash Code</p>
                                    <p className="text-sm font-mono font-black text-cyan-400 tracking-wider">SEC_0xFAE3...89BC</p>
                                </div>
                            </div>
                            <div className="border-l-2 border-cyan-400/30 pl-6 py-1">
                                <p className="text-[8px] text-cyan-800 uppercase font-black tracking-widest mb-1">Assignment Date</p>
                                <p className="text-sm font-black text-white tracking-widest uppercase">{new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                            </div>
                        </div>

                        <div className="flex flex-col items-center">
                            <div className={`w-36 h-36 flex items-center justify-center border-4 border-cyan-400/50 relative glow-rank-S mb-4`}>
                                <div className="absolute inset-2 border border-cyan-400/10" />
                                <span className="text-7xl font-black font-['Orbitron'] text-white">S</span>
                            </div>
                            <p className="text-[9px] text-cyan-400 font-black uppercase tracking-[0.5em]">Shadow Grade</p>
                        </div>

                        <div className="text-right">
                             <div className="mb-4 flex justify-end">
                                <Zap className="text-cyan-400 w-10 h-10 drop-shadow-[0_0_10px_rgba(0,242,255,0.5)]" />
                            </div>
                            <p className="text-xl font-black text-white font-['Orbitron'] tracking-tighter">THE SYSTEM CORE</p>
                            <div className="w-48 h-[1px] bg-cyan-900 ml-auto my-2" />
                            <p className="text-[8px] text-cyan-700 uppercase font-black tracking-[0.3em]">Master Administrator</p>
                        </div>
                    </div>
                </div>
            </motion.div>

            {/* Hint */}
            <div className="mt-12 text-center">
                <p className="text-[9px] text-cyan-900 font-black uppercase tracking-[0.8em] animate-pulse">PRESS [P] TO SYNCHRONIZE PHYSICAL PRINT</p>
            </div>
        </div>
    );
};

export default CertificatePreview;
