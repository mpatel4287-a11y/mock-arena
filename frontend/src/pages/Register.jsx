import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { User, Mail, Key, Shield, Scroll, Zap, Target } from 'lucide-react';
import { motion } from 'framer-motion';

const Register = () => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { register } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await register(name, email, password);
            alert('AWAKENING COMPLETE. PROCEED TO AUTHENTICATION.');
            navigate('/login');
        } catch (err) {
            setError(err.response?.data?.detail || 'REGISTRATION SEQUENCE INTERRUPTED.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-black overflow-hidden relative">
            <div className="absolute inset-0 z-0 opacity-20">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_#a855f720_0%,_transparent_70%)] opacity-20" />
                <div className="system-ripple" />
            </div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="system-window w-full max-w-2xl p-10 z-20 border-purple-500/50 shadow-[0_0_30px_rgba(168,85,247,0.2)]"
            >
                <div className="flex flex-col items-center mb-8 border-b border-purple-900/50 pb-6 relative">
                    <div className="w-24 h-24 bg-black border border-purple-500 flex items-center justify-center mb-6 relative">
                        <div className="absolute inset-0 bg-purple-500/10 animate-pulse" />
                        <Target className="text-purple-400 w-12 h-12 drop-shadow-[0_0_15px_rgba(168,85,247,1)]" />
                    </div>
                    <h1 className="system-header text-3xl mb-1 font-black text-center text-purple-400">PLAYER ENLISTMENT</h1>
                    <p className="text-purple-500/60 uppercase text-[10px] tracking-[0.4em] font-bold">New Awakening Sequence</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="text-purple-400/70 text-[10px] uppercase tracking-[0.3em] font-bold mb-2 block">Player Identifier (Name)</label>
                        <div className="relative">
                            <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-purple-700" />
                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                                className="w-full bg-black/40 border border-purple-900/50 py-4 pl-12 pr-4 focus:outline-none focus:border-purple-400 focus:bg-purple-950/20 transition-all text-white text-sm font-light tracking-widest placeholder:text-purple-900"
                                placeholder="JIN_WOO"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="text-purple-400/70 text-[10px] uppercase tracking-[0.3em] font-bold mb-2 block">Communication Channel (Email)</label>
                        <div className="relative">
                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-purple-700" />
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                className="w-full bg-black/40 border border-purple-900/50 py-4 pl-12 pr-4 focus:outline-none focus:border-purple-400 focus:bg-purple-950/20 transition-all text-white text-sm font-light tracking-widest placeholder:text-purple-900"
                                placeholder="PLAYER@SYSTEM.COM"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="text-purple-400/70 text-[10px] uppercase tracking-[0.3em] font-bold mb-2 block">Access Code (Password)</label>
                        <div className="relative">
                            <Key className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-purple-700" />
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                className="w-full bg-black/40 border border-purple-900/50 py-4 pl-12 pr-4 focus:outline-none focus:border-purple-400 focus:bg-purple-950/20 transition-all text-white text-sm font-light tracking-widest placeholder:text-purple-900"
                                placeholder="••••••••"
                            />
                        </div>
                    </div>

                    {error && (
                        <div className="bg-red-950/40 border border-red-500/50 p-4 text-[10px] font-bold text-red-400 flex items-center justify-center uppercase tracking-widest">
                            {error}
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-transparent border border-purple-500 text-purple-400 font-['Orbitron'] py-5 text-sm uppercase tracking-widest hover:bg-purple-500 hover:text-black transition-all hover:shadow-[0_0_30px_rgba(168,85,247,0.5)]"
                    >
                        {loading ? 'PROCESSING...' : 'CONFIRM AWAKENING'}
                    </button>
                </form>

                <div className="mt-10 pt-6 border-t border-purple-900/20 text-center">
                    <p className="text-[10px] text-purple-800 mb-3 font-bold uppercase tracking-widest">Already awakened?</p>
                    <Link to="/login" className="text-purple-400 text-xs font-black uppercase tracking-[0.3em] hover:text-white transition-all">
                        Return to Authentication
                    </Link>
                </div>
            </motion.div>
        </div>
    );
};

export default Register;
