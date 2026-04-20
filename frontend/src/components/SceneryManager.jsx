import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const SceneryEntity = ({ type, isPaused }) => {
    const [pos] = useState(() => ({
        left: `${Math.random() * 100}%`,
        top: `${Math.random() * 100}%`,
    }));

    return (
        <motion.div
            className="fixed pointer-events-none z-0"
            style={{ 
                left: pos.left, 
                top: pos.top,
                width: type === 'scan' ? '2px' : '3px',
                height: type === 'scan' ? '100vh' : '3px',
                background: 'var(--system-blue)',
                boxShadow: `0 0 15px var(--system-blue)`,
                opacity: 0.1
            }}
            animate={isPaused ? {} : {
                left: [`${parseInt(pos.left)}%`, `${(parseInt(pos.left) + 20) % 100}%`],
                opacity: [0, 0.2, 0]
            }}
            transition={{
                duration: 10 + Math.random() * 20,
                repeat: Infinity,
                ease: "easeInOut"
            }}
        />
    );
};

const SceneryManager = ({ isPaused = false }) => {
    return (
        <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
            {/* System Motes (Using CSS Class) */}
            {[...Array(20)].map((_, i) => (
                <div 
                    key={i} 
                    className="mote-particle"
                    style={{ 
                        left: `${Math.random() * 100}%`, 
                        top: `${Math.random() * 100}%`,
                        animationDelay: `${Math.random() * 10}s`,
                        opacity: Math.random() * 0.5
                    }}
                />
            ))}

            {/* Vertical Scan Beams */}
            {[...Array(5)].map((_, i) => (
                <SceneryEntity key={i} type="scan" isPaused={isPaused} />
            ))}
        </div>
    );
};

export default SceneryManager;
