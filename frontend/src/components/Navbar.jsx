import React from 'react';
import { useAuth } from '../context/AuthContext';
import { LogOut, User, Activity, Zap, Shield } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const Navbar = () => {
    const { user, logout } = useAuth();

    return (
        <nav className="mx-6 mt-6 relative z-50">
            <div className="system-window px-10 py-5 flex flex-col md:flex-row justify-between items-center border-cyan-500/20">
                {/* Brand / Logo */}
                <Link to="/dashboard" className="flex items-center gap-6 group mb-4 md:mb-0">
                    <div className="relative w-12 h-12 flex items-center justify-center border border-cyan-400 group-hover:border-white transition-all">
                        <Zap className="text-cyan-400 group-hover:text-white drop-shadow-[0_0_10px_rgba(0,242,255,1)]" size={24} />
                        <div className="absolute inset-0 bg-cyan-400/10 animate-pulse" />
                    </div>
                    <div>
                        <h1 className="system-header text-3xl flex items-center gap-3">
                            SYSTEM<span className="text-white opacity-80">INTERFACE</span>
                        </h1>
                        <p className="text-[10px] uppercase tracking-[0.5em] font-black text-cyan-900 group-hover:text-cyan-400 transition-all">Authorized Leveling Protocol</p>
                    </div>
                </Link>

                {/* User Stats/Actions Bundle */}
                <div className="flex items-center gap-10">
                    {/* Player Info Chip */}
                    <div className="hidden sm:flex items-center gap-5 px-6 py-2 bg-black/40 border border-cyan-900/40">
                        <div className="flex flex-col items-end">
                            <span className="text-[9px] text-cyan-800 font-bold uppercase tracking-widest">Ranker</span>
                            <span className="text-sm font-black text-white tracking-widest">{user?.name?.toUpperCase() || 'PLAYER_ONE'}</span>
                        </div>
                        <div className="w-10 h-10 rounded-none border border-cyan-400/30 bg-cyan-950/20 flex items-center justify-center">
                            <User size={20} className="text-cyan-400" />
                        </div>
                    </div>

                    {/* Navigation Actions */}
                    <div className="flex items-center gap-4">
                        <Link to="/dashboard" className="p-3 text-cyan-700 hover:text-cyan-400 transition-colors" title="System Map">
                            <Activity size={24} />
                        </Link>

                        <div className="w-[1px] h-8 bg-cyan-900/30"></div>

                        <button
                            onClick={logout}
                            className="bg-transparent border border-red-900/50 p-3 text-red-900 hover:bg-red-900 hover:text-white transition-all flex items-center gap-2 group"
                            title="Terminate Connection"
                        >
                            <span className="text-[10px] font-black uppercase tracking-widest hidden lg:inline">Terminate</span>
                            <LogOut size={20} />
                        </button>
                    </div>
                </div>
            </div>

            {/* Subtle Blue "Scanline" Under Navbar */}
            <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-cyan-500/40 to-transparent mt-1 shadow-[0_0_10px_rgba(0,242,255,0.3)]" />
        </nav>
    );
};

export default Navbar;
