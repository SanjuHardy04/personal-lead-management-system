import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { PageWrapper } from '../components/layout/PageWrapper';
import { useStats } from '../hooks/useStats';
import { useProjects } from '../hooks/useProjects';
import { useLeads } from '../hooks/useLeads';
import { useSaturation } from '../hooks/useSaturation';
import { useSettingsStore } from '../store/settingsStore';
import { formatCurrency } from '../utils/calculations';
import {
  LayoutGrid, Target, IndianRupee,
  Send, TrendingUp, Wallet, AlertCircle,
  ArrowRight, CheckCircle2
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { StatCard } from '../components/ui/StatCard';
import { useUIStore } from '../store/uiStore';
import { LeadTable } from '../components/leads/LeadTable';
import { LeadDetailDrawer } from '../components/leads/LeadDetailDrawer';
import { LeadForm } from '../components/leads/LeadForm';
import { RevenuePulse } from '../components/charts/RevenuePulse';
import { Modal } from '../components/ui/Modal';
import { PortalActivityFeed } from '../components/dashboard/PortalActivityFeed';
import { useChecklistStore } from '../store/useChecklistStore';
import { Confetti } from '../components/ui/Confetti';
import { EmpireVictoryModal } from '../components/dashboard/EmpireVictoryModal';
import { Flame, Sparkles, Volume2, VolumeX } from 'lucide-react';

export const Dashboard: React.FC = () => {
  const stats = useStats();
  const { slotsUsed } = useProjects();
  const { filteredLeads } = useLeads();
  const { saturationData } = useSaturation();
  const { openModal, activeModal, closeModal } = useUIStore();
  const { owner } = useSettingsStore();

  const topCities = [...saturationData].sort((a, b) => b.reached - a.reached).slice(0, 3);

  const checklistItems = React.useMemo(() => [
    "Check overdue projects",
    `Send ${owner.dailyOutreachTarget} new outreaches`,
    "Follow up with FU1 due",
    "Review contract sent 3d+",
    "Update revision notes",
    "Request referrals from closed"
  ], [owner.dailyOutreachTarget]);

  const { tasks, empireStreak, checklistComplete, completionHistory, initializeSubsystems, toggleTask, triggerVictory } = useChecklistStore();
  const [showVictory, setShowVictory] = React.useState(false);
  const [waveTrigger, setWaveTrigger] = React.useState(0);
  const [celebrationStreak, setCelebrationStreak] = React.useState(empireStreak);
  const [reducedMotion, setReducedMotion] = React.useState(false);
  const [fxEnabled, setFxEnabled] = React.useState<boolean>(() => {
    const saved = localStorage.getItem('celebration_fx_enabled');
    return saved == null ? true : saved === 'true';
  });

  const completedCount = tasks.filter(Boolean).length;
  const completionPercent = Math.round((completedCount / Math.max(1, checklistItems.length)) * 100);

  const getCelebrationTier = (streak: number): 'basic' | 'elevated' | 'legendary' => {
    if (streak >= 7) return 'legendary';
    if (streak >= 3) return 'elevated';
    return 'basic';
  };

  const celebrationTier = getCelebrationTier(celebrationStreak || empireStreak);

  const toggleFx = () => {
    setFxEnabled((prev) => {
      const next = !prev;
      localStorage.setItem('celebration_fx_enabled', String(next));
      return next;
    });
  };

  React.useEffect(() => {
    initializeSubsystems(checklistItems.length);
  }, [initializeSubsystems, checklistItems.length]);

  React.useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const apply = () => setReducedMotion(media.matches);
    apply();
    media.addEventListener('change', apply);
    return () => media.removeEventListener('change', apply);
  }, []);

  const handleTaskToggle = (index: number) => {
    const currentTasks = [...tasks];
    currentTasks[index] = !currentTasks[index];
    toggleTask(index);
    
    // Use currentTasks (the toggled state) to check if all complete
    const allComplete = currentTasks.every(Boolean);
    if (allComplete && !checklistComplete) {
      triggerVictory();
      const nextStreak = empireStreak + 1;
      setCelebrationStreak(nextStreak);
      setWaveTrigger(v => v + 1);
      setShowVictory(true);

      if (fxEnabled) {
        if (!reducedMotion) {
          try {
            const chime = new Audio('/music/celebration.mp3');
            chime.volume = 0.35;
            chime.play().catch(() => {});
          } catch {}
        }
        if ('vibrate' in navigator) {
          navigator.vibrate(30);
        }
      }
    } else if (showVictory && !allComplete) {
      setShowVictory(false);
    }
  };

  const heatmapDates = React.useMemo(() => {
    const now = new Date();
    return Array.from({ length: 30 }, (_, i) => {
      const d = new Date(now);
      d.setDate(now.getDate() - (29 - i));
      return d.toISOString().split('T')[0];
    });
  }, []);

  return (
    <PageWrapper title="Business Overview">
      {showVictory && <Confetti intensity={celebrationTier} reducedMotion={reducedMotion} />}
      <EmpireVictoryModal 
        isOpen={showVictory} 
        onClose={() => setShowVictory(false)} 
        streak={celebrationStreak || empireStreak}
        tier={celebrationTier}
      />

      <div className="space-y-8 pb-12">
        {/* Revenue Pulse Row */}
        <RevenuePulse
          collected={stats.currentMonthRevenue}
          pending={stats.pendingRevenue}
          trend={stats.revenueTrend}
        />

        {/* Remaining KPI Row */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Slots Used"
            value={slotsUsed}
            icon={<LayoutGrid size={20} />}
            progress={{ value: slotsUsed, max: owner.weeklySlotMax }}
          />
          <StatCard
            label="Monthly Clients"
            value={`${stats.monthlyClients}/${stats.clientTarget}`}
            icon={<Target size={20} />}
            progress={{ value: stats.monthlyClients, max: stats.clientTarget }}
          />
          <StatCard
            label="Outreach Today"
            value={`${stats.outreachToday}/${owner.dailyOutreachTarget}`}
            icon={<Send size={20} />}
            progress={{ value: stats.outreachToday, max: owner.dailyOutreachTarget }}
          />
          <StatCard
            label="Pipeline Value"
            value={formatCurrency(stats.activePipelineValue)}
            icon={<TrendingUp size={20} />}
          />
        </div>

        {/* Priority Alerts & Activity */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Main Table Area */}
          <div className="lg:col-span-8 space-y-6">
            <Card className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2 text-danger">
                  <AlertCircle size={20} />
                  <h3 className="font-bold text-text-primary">High Priority Actions</h3>
                </div>
                <Link to="/leads">
                  <Button variant="ghost" size="sm">View All <ArrowRight size={14} className="ml-1" /></Button>
                </Link>
              </div>
              <LeadTable />
            </Card>
          </div>

          {/* Activity & Sidebar */}
          <div className="lg:col-span-4 space-y-6">
            <Card className="hover:border-accent/10 transition-colors">
              <PortalActivityFeed />
            </Card>

            <Card className="bg-bg-card border-border-subtle hover:border-accent/30 transition-all space-y-4 shadow-lg overflow-hidden relative group">
              {checklistComplete && (
                <div className="absolute inset-0 bg-accent/5 pointer-events-none" />
              )}
              
              <div className="flex justify-between items-center relative z-10 gap-3">
                <h3 className="font-bold text-text-primary flex items-center text-lg tracking-tight">
                  <CheckCircle2 size={20} className={`mr-2 transition-colors duration-500 ${checklistComplete ? 'text-success' : 'text-accent'}`} />
                  Daily Execution
                </h3>
                
                <div className="flex items-center gap-2">
                  <button
                    onClick={toggleFx}
                    className="h-8 w-8 inline-flex items-center justify-center rounded-lg border border-white/10 bg-white/5 text-text-muted hover:text-white hover:bg-white/10 transition-colors"
                    title={fxEnabled ? 'Celebration effects on' : 'Celebration effects off'}
                  >
                    {fxEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
                  </button>
                  <div className="relative h-9 w-9">
                    <svg viewBox="0 0 36 36" className="h-9 w-9 -rotate-90">
                      <circle cx="18" cy="18" r="15" className="fill-none stroke-white/10" strokeWidth="3" />
                      <circle
                        cx="18"
                        cy="18"
                        r="15"
                        className="fill-none stroke-accent transition-all duration-500"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeDasharray={`${(completionPercent / 100) * 94} 94`}
                      />
                    </svg>
                    <span className="absolute inset-0 grid place-items-center text-[9px] font-black text-text-primary">{completionPercent}</span>
                  </div>
                  <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full border transition-all duration-500 ${checklistComplete ? 'bg-orange-500/20 border-orange-500/50 shadow-[0_0_10px_rgba(249,115,22,0.3)] text-orange-400' : 'bg-white/5 border-white/10 text-text-muted'}`}>
                  <Flame size={14} className={empireStreak >= 8 ? 'text-orange-400 animate-bounce' : checklistComplete || empireStreak > 0 ? 'text-orange-500 animate-pulse' : ''} />
                  <span className="text-xs font-black uppercase tracking-wider">{empireStreak} Day{empireStreak !== 1 ? 's' : ''}</span>
                  </div>
                </div>
              </div>
              
              <div className="space-y-2.5 relative z-10">
                {checklistItems.map((item, i) => {
                  const isChecked = tasks[i] || false;
                  return (
                    <motion.label 
                      key={i} 
                      initial={false}
                      animate={waveTrigger > 0 ? { x: [0, 4, 0], opacity: [1, 0.95, 1] } : { x: 0, opacity: 1 }}
                      transition={{ duration: reducedMotion ? 0.01 : 0.45, delay: reducedMotion ? 0 : i * 0.05 }}
                      className={`flex items-center space-x-3 cursor-pointer group p-2 rounded-lg transition-all duration-300 ${isChecked ? 'bg-success/5 border border-success/10' : 'hover:bg-bg-surface border border-transparent'}`}
                    >
                      <input 
                        type="checkbox" 
                        checked={isChecked}
                        onChange={() => handleTaskToggle(i)}
                        className={`h-5 w-5 rounded border-2 transition-colors duration-300 ${isChecked ? 'border-success bg-success text-white' : 'border-border-subtle bg-bg-card text-accent focus:ring-accent group-hover:border-accent/50'}`} 
                      />
                      <span className={`text-sm transition-all duration-300 ${isChecked ? 'text-text-muted line-through opacity-70 font-medium' : 'text-text-primary font-medium group-hover:text-accent'}`}>
                        {item}
                      </span>
                    </motion.label>
                  );
                })}
              </div>

              <div className="pt-2 border-t border-border-subtle/60">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-[10px] text-text-muted uppercase tracking-widest">30 Day Heatmap</p>
                  <span className="text-[10px] text-text-dim">{completionHistory.length} wins</span>
                </div>
                <div className="grid grid-cols-10 gap-1.5">
                  {heatmapDates.map((date) => {
                    const done = completionHistory.includes(date);
                    return (
                      <div
                        key={date}
                        title={`${date} ${done ? 'completed' : 'pending'}`}
                        className={`h-2.5 rounded-sm transition-colors ${done ? 'bg-success/80 shadow-[0_0_8px_rgba(16,185,129,0.35)]' : 'bg-white/10'}`}
                      />
                    );
                  })}
                </div>
                {checklistComplete && (
                  <div className="mt-3 inline-flex items-center gap-1.5 px-2 py-1 rounded-full bg-amber-500/10 border border-amber-400/30 text-amber-200 text-[10px] font-black uppercase tracking-widest">
                    <Sparkles size={11} /> Empire streak secured
                  </div>
                )}
              </div>
            </Card>

            <Card className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-text-primary">Market Saturation</h3>
                <Link to="/cities">
                   <Button variant="ghost" size="sm" className="p-0 h-auto text-xs text-accent">Full Map</Button>
                </Link>
              </div>
              <div className="space-y-4">
                {topCities.map((city) => (
                  <div key={city.name} className="space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="font-medium text-text-muted">{city.name}</span>
                      <span className="font-bold text-text-primary">{city.satPercent.toFixed(1)}%</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-bg-surface">
                      <div
                        className={`h-full transition-all duration-500 ${city.satPercent > 70 ? 'bg-danger' : city.satPercent > 40 ? 'bg-warning' : 'bg-success'}`}
                        style={{ width: `${city.satPercent}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </div>

      <LeadDetailDrawer />
    </PageWrapper>
  );
};
