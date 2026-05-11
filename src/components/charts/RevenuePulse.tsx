import React from 'react';
import { motion } from 'framer-motion';
import { IndianRupee, TrendingUp, ArrowUpRight, ShieldCheck, Zap } from 'lucide-react';
import { formatCurrency } from '../../utils/calculations';

interface RevenuePulseProps {
  collected: number;
  pending: number;
  trend: number;
}

export const RevenuePulse: React.FC<RevenuePulseProps> = ({ collected, pending, trend }) => {
  const total = collected + pending;
  const collectionRate = total > 0 ? (collected / total) * 100 : 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Main Pulse Card */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="lg:col-span-2 relative h-64 overflow-hidden rounded-[2.5rem] bg-bg-card border border-border-subtle p-8 shadow-2xl flex flex-col justify-between"
      >
        {/* Animated Background Orbs */}
        <motion.div 
          animate={{ x: [0, 20, 0], y: [0, -20, 0] }}
          transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
          className="absolute -top-20 -right-20 w-64 h-64 bg-accent/10 rounded-full blur-[80px]" 
        />
        <motion.div 
          animate={{ x: [0, -30, 0], y: [0, 40, 0] }}
          transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
          className="absolute -bottom-40 -left-20 w-80 h-80 bg-success/10 rounded-full blur-[100px]" 
        />

        <div className="relative z-10 flex justify-between items-start">
          <div className="space-y-1">
            <div className="flex items-center space-x-2 text-text-dim">
              <ShieldCheck size={16} />
              <span className="text-[10px] font-bold uppercase tracking-widest leading-none">Cashed-in Revenue (MTD)</span>
            </div>
            <h2 className="text-5xl font-black text-text-primary tracking-tighter leading-tight">
              {formatCurrency(collected)}
            </h2>
          </div>
          <div className={`flex items-center px-3 py-1.5 rounded-xl bg-success/10 border border-success/20 text-success text-xs font-bold`}>
            {trend >= 0 ? '+' : ''}{trend.toFixed(1)}% <ArrowUpRight size={14} className="ml-1" />
          </div>
        </div>

        <div className="relative z-10 space-y-4">
          <div className="flex justify-between items-end">
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-text-muted uppercase tracking-widest">Pipeline Achievement</span>
              <p className="text-lg font-bold text-text-primary">{collectionRate.toFixed(1)}% Collected</p>
            </div>
            <div className="text-right">
              <span className="text-[10px] font-bold text-text-muted uppercase tracking-widest">Total Value</span>
              <p className="text-lg font-bold text-text-primary">{formatCurrency(total)}</p>
            </div>
          </div>
          <div className="h-3 w-full bg-bg-surface rounded-full overflow-hidden border border-border-subtle p-0.5">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${collectionRate}%` }}
              transition={{ duration: 1.5, ease: "circOut" }}
              className="h-full bg-gradient-to-r from-success to-accent rounded-full relative"
            >
              <div className="absolute top-0 right-0 h-full w-2 bg-white/40 blur-sm" />
            </motion.div>
          </div>
        </div>
      </motion.div>

      {/* Side Pulse Card */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1 }}
        className="relative bg-accent rounded-[2.5rem] p-8 text-white shadow-xl shadow-accent/30 flex flex-col justify-between overflow-hidden group"
      >
        <div className="absolute top-0 right-0 p-10 opacity-10 group-hover:scale-110 transition-transform duration-500">
          <TrendingUp size={120} />
        </div>
        
        <div className="space-y-1 relative z-10">
          <div className="flex items-center space-x-2 text-white/70">
            <Zap size={16} fill="white" className="text-white" />
            <span className="text-[10px] font-bold uppercase tracking-widest">Pending Revenue</span>
          </div>
          <h2 className="text-4xl font-black tracking-tighter leading-tight">
            {formatCurrency(pending)}
          </h2>
        </div>

        <div className="space-y-3 relative z-10">
          <p className="text-xs font-medium text-white/80 leading-relaxed">
            Your revenue lock-in is performing <span className="font-bold">better than last month</span>. Focus on closing 3 more contracts.
          </p>
          <button className="w-full py-3 bg-white text-accent rounded-2xl font-bold text-sm hover:bg-opacity-95 transition-all shadow-lg">
            Boost Follow-ups
          </button>
        </div>
      </motion.div>
    </div>
  );
};
