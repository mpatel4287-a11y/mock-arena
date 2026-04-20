import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { Shield, Key, Mail, Cpu, Zap } from 'lucide-react';
import { motion } from 'framer-motion';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await login(email, password);
            navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.detail || 'AUTHENTICATION REJECTED BY THE SYSTEM.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-black overflow-hidden relative">
            {/* Solo Leveling Background Effects */}
            <div className="absolute inset-0 z-0 opacity-20">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--system-blue)_0%,_transparent_70%)] opacity-20" />
                <div className="system-ripple" />
            </div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="system-window w-full max-w-lg p-12 z-20"
            >
                <div className="flex flex-col items-center mb-10 border-b border-cyan-900/50 pb-8 relative">
                    <div className="w-24 h-24 bg-black border border-cyan-400 flex items-center justify-center mb-6 relative">
                        <div className="absolute inset-0 bg-cyan-400/5 animate-pulse" />
                        <div className="absolute -inset-4 bg-cyan-400/5 blur-2xl animate-pulse" />
                        <Zap className="text-cyan-400 w-12 h-12 drop-shadow-[0_0_20px_rgba(0,242,255,1)]" />
                    </div>
                    <h1 className="system-header text-4xl mb-2 font-black text-center tracking-[0.4em]">THE AWAKENING</h1>
                    <div className="flex items-center gap-3">
                        <div className="h-[1px] w-12 bg-cyan-900" />
                        <p className="text-cyan-600 uppercase text-[9px] tracking-[0.8em] font-black">PLAYER IDENTITY SYNC</p>
                        <div className="h-[1px] w-12 bg-cyan-900" />
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-10">
                    <div>
                        <div className="flex justify-between items-end mb-3">
                            <label className="text-cyan-600 text-[9px] uppercase tracking-[0.4em] font-black">ID_SYNC_KEY</label>
                            <span className="text-[8px] text-zinc-800 font-mono tracking-tighter">SECURED_BY_SYSTEM</span>
                        </div>
                        <div className="relative">
                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-cyan-900" />
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                className="w-full bg-black border border-cyan-900/30 py-5 pl-12 pr-4 focus:outline-none focus:border-cyan-400 focus:bg-cyan-950/20 transition-all text-white text-xs font-bold tracking-[0.2em] placeholder:text-cyan-950"
                                placeholder="IDENTIFIER@SYSTEM.NET"
                            />
                        </div>
                    </div>

                    <div>
                        <div className="flex justify-between items-end mb-3">
                            <label className="text-cyan-600 text-[9px] uppercase tracking-[0.4em] font-black">AUTH_TOKEN</label>
                            <span className="text-[8px] text-zinc-800 font-mono tracking-tighter">HASH_ENCRYPTED</span>
                        </div>
                        <div className="relative">
                            <Key className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-cyan-900" />
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                className="w-full bg-black border border-cyan-900/30 py-5 pl-12 pr-4 focus:outline-none focus:border-cyan-400 focus:bg-cyan-950/20 transition-all text-white text-xs font-bold tracking-[0.2em] placeholder:text-cyan-950"
                                placeholder="••••••••"
                            />
                        </div>
                    </div>

                    {error && (
                        <motion.div
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="bg-red-950/20 border border-red-500/30 p-4 text-[10px] font-black text-red-500 flex items-center justify-center uppercase tracking-[0.3em]"
                        >
                            <Shield className="w-4 h-4 mr-3 opacity-70" />
                            {error}
                        </motion.div>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full btn-system py-6 text-xs font-black tracking-[0.5em]"
                    >
                        {loading ? 'SYNCHRONIZING...' : 'SYNCHRONIZE WITH SYSTEM'}
                    </button>
                </form>

                <div className="mt-12 pt-8 border-t border-cyan-900/10 text-center">
                    <p className="text-[9px] text-zinc-700 mb-4 font-black uppercase tracking-[0.5em]">Unregistered Lifeform?</p>
                    <Link to="/register" className="text-cyan-500 text-[10px] font-black uppercase tracking-[0.4em] hover:text-cyan-400 hover:drop-shadow-[0_0_10px_rgba(0,242,255,0.4)] transition-all">
                        Initiate Registration
                    </Link>
                </div>
            </motion.div>
        </div>
    );
};

export default Login;
