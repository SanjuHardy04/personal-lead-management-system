import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { ShieldCheck, Flame, X, Trophy } from 'lucide-react';

interface EmpireVictoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  streak: number;
  tier?: 'basic' | 'elevated' | 'legendary';
}

const MOTIVATIONS = [
  "The top 1% do the boring work everyday.",
  "Amateurs wait for inspiration. Professionals get to work.",
  "Your empire is built block by block, lead by lead.",
  "Consistency is the only bridge between goals and reality.",
  "Another day conquered. The competition isn't even close.",
  "You don't rise to the level of your goals, you fall to the level of your systems."
];

export const EmpireVictoryModal: React.FC<EmpireVictoryModalProps> = ({ isOpen, onClose, streak, tier = 'basic' }) => {
  const quote = MOTIVATIONS[new Date().getDay() % MOTIVATIONS.length];
  const [mouseTilt, setMouseTilt] = React.useState({ x: 0, y: 0 });
  const isLegendary = tier === 'legendary';
  const isElevatedOrAbove = tier !== 'basic';

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(onClose, 8000);
      return () => clearTimeout(timer);
    }
  }, [isOpen, onClose]);

  if (!isOpen) return null;
  if (typeof document === 'undefined') return null;

  return createPortal((
    <div className="fixed inset-0 z-[110] flex items-center justify-center">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/90"
        onClick={onClose}
      />

      {/* Card */}
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.8, opacity: 0 }}
        onMouseMove={(e) => {
          if (!isElevatedOrAbove) return;
          const rect = e.currentTarget.getBoundingClientRect();
          const x = (e.clientX - rect.left - rect.width / 2) / rect.width;
          const y = (e.clientY - rect.top - rect.height / 2) / rect.height;
          setMouseTilt({ x, y });
        }}
        onMouseLeave={() => setMouseTilt({ x: 0, y: 0 })}
        style={{
          rotateY: isElevatedOrAbove ? mouseTilt.x * 5 : 0,
          rotateX: isElevatedOrAbove ? mouseTilt.y * -4 : 0,
        }}
        className="relative z-[120] max-w-md w-full mx-4 bg-gray-900 border border-white/10 rounded-3xl p-8 shadow-2xl overflow-hidden"
      >
        {isElevatedOrAbove && (
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute -top-24 -right-16 h-52 w-52 rounded-full bg-blue-500/15 blur-3xl" />
            <div className="absolute -bottom-16 -left-10 h-44 w-44 rounded-full bg-amber-400/10 blur-3xl" />
          </div>
        )}
        {isLegendary && (
          <motion.div
            className="absolute inset-0 pointer-events-none"
            animate={{ backgroundPositionX: ['0%', '200%'] }}
            transition={{ repeat: Infinity, duration: 3.2, ease: 'linear' }}
            style={{
              backgroundImage: 'linear-gradient(120deg, transparent 20%, rgba(255,255,255,0.06) 35%, transparent 50%)',
              backgroundSize: '200% 100%',
            }}
          />
        )}
        <button 
          onClick={onClose}
          className="absolute top-3 right-3 text-gray-500 hover:text-white p-2"
        >
          <X size={20} />
        </button>

        <div className="flex flex-col items-center text-center">
          <div className="h-20 w-20 rounded-full bg-blue-500/20 border border-blue-500/30 flex items-center justify-center mb-4">
            <Trophy size={40} className="text-blue-500" />
          </div>

          <h2 className="text-3xl font-black text-white uppercase mb-2">
            Masterpiece<br/>Secured
          </h2>
          
          <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 mb-4">
            <Flame className="text-orange-500" size={20} />
            <span className="text-lg font-bold text-white uppercase">
              {streak} {streak === 1 ? 'Day' : 'Days'} Run
            </span>
          </div>

          {isLegendary && (
            <div className="mb-4 px-3 py-1 rounded-full bg-amber-400/15 border border-amber-300/40 text-amber-200 text-[10px] font-black tracking-[0.2em] uppercase">
              Legendary Consistency
            </div>
          )}

          <p className="text-gray-400 italic leading-relaxed">
            "{quote}"
          </p>
        </div>
      </motion.div>
    </div>
  ), document.body);
};
