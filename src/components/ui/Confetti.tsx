import React from 'react';
import { motion } from 'framer-motion';

interface ConfettiProps {
  intensity?: 'basic' | 'elevated' | 'legendary';
  reducedMotion?: boolean;
}

export const Confetti: React.FC<ConfettiProps> = ({ intensity = 'basic', reducedMotion = false }) => {
  const paletteByTier = {
    basic: ['#f59e0b', '#fbbf24', '#06b6d4'],
    elevated: ['#f59e0b', '#fbbf24', '#d97706', '#8b5cf6', '#6366f1', '#06b6d4'],
    legendary: ['#f59e0b', '#fbbf24', '#facc15', '#d97706', '#8b5cf6', '#6366f1', '#06b6d4', '#ffffff'],
  } as const;

  const pieceCount = reducedMotion ? 14 : intensity === 'legendary' ? 60 : intensity === 'elevated' ? 42 : 24;
  const colors = paletteByTier[intensity];
  const pieces = Array.from({ length: pieceCount }, (_, i) => i);
  
  return (
    <div className="fixed inset-0 pointer-events-none z-[100] overflow-hidden">
      {pieces.map((i) => (
        <motion.div
          key={i}
          className="absolute w-2.5 h-2.5 rounded-sm shadow-[0_0_8px_rgba(251,191,36,0.5)]"
          style={{
            backgroundColor: colors[i % colors.length],
            left: `${Math.random() * 100}%`,
            top: '-20px',
          }}
          animate={{
            y: ['0vh', '120vh'],
            x: [0, (Math.random() - 0.5) * (reducedMotion ? 80 : 260)],
            rotate: [0, Math.random() * (reducedMotion ? 180 : 1080)],
            opacity: [1, 1, 0],
          }}
          transition={{
            duration: reducedMotion ? 1.8 : 2.4 + Math.random() * 1.8,
            delay: Math.random() * 0.5,
            ease: 'easeIn',
          }}
        />
      ))}
    </div>
  );
};
