import { useEffect, useRef, useCallback } from 'react';
import confetti from 'canvas-confetti';
import toast from 'react-hot-toast';

const STORAGE_KEY = 'revenue_milestones_notified';

interface Milestone {
  key: string;
  label: string;
  emoji: string;
  toastMsg: string;
  confettiIntensity: 'light' | 'medium' | 'heavy';
}

const PERCENT_MILESTONES: Milestone[] = [
  { key: 'pct_25', label: '25%', emoji: '🔥', toastMsg: 'Quarter way to goal!', confettiIntensity: 'light' },
  { key: 'pct_50', label: '50%', emoji: '🎯', toastMsg: 'Halfway there! Keep pushing!', confettiIntensity: 'medium' },
  { key: 'pct_75', label: '75%', emoji: '🚀', toastMsg: 'Almost there! Finish strong!', confettiIntensity: 'medium' },
  { key: 'pct_100', label: '100%', emoji: '🏆', toastMsg: 'GOAL ACHIEVED! You crushed it!', confettiIntensity: 'heavy' },
];

const LAKH_MILESTONE_INTERVAL = 100000;

function getNotified(): Set<string> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return new Set(raw ? JSON.parse(raw) : []);
  } catch {
    return new Set();
  }
}

function saveNotified(key: string) {
  try {
    const set = getNotified();
    set.add(key);
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...set]));
  } catch {}
}

function fire(intensity: 'light' | 'medium' | 'heavy') {
  const defaults = {
    spread: 60,
    ticks: 60,
    gravity: 0.8,
    decay: 0.94,
    startVelocity: 30,
    colors: ['#22c55e', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6'],
  };

  switch (intensity) {
    case 'light':
      confetti({ ...defaults, particleCount: 40 });
      break;
    case 'medium':
      confetti({ ...defaults, particleCount: 80, spread: 90 });
      confetti({ ...defaults, particleCount: 40, spread: 120, angle: 60, startVelocity: 40 });
      confetti({ ...defaults, particleCount: 40, spread: 120, angle: 120, startVelocity: 40 });
      break;
    case 'heavy':
      confetti({ ...defaults, particleCount: 120, spread: 100 });
      setTimeout(() => confetti({ ...defaults, particleCount: 100, spread: 120, startVelocity: 50 }), 200);
      setTimeout(() => confetti({ ...defaults, particleCount: 80, spread: 140, startVelocity: 60 }), 400);
      setTimeout(() => confetti({ ...defaults, particleCount: 60, spread: 160, startVelocity: 40 }), 600);
      break;
  }
}

export function useMilestoneTracker(totalRevenue: number, revenueGoal: number) {
  const prevRevenue = useRef(totalRevenue);

  const checkMilestones = useCallback((revenue: number, goal: number) => {
    if (goal <= 0) return;
    const notified = getNotified();
    const pct = goal > 0 ? revenue / goal : 0;

    for (const m of PERCENT_MILESTONES) {
      const threshold = parseInt(m.key.split('_')[1]) / 100;
      if (pct >= threshold && !notified.has(m.key)) {
        saveNotified(m.key);
        fire(m.confettiIntensity);
        toast.success(`${m.emoji} ${m.toastMsg}`, { duration: 4000 });
      }
    }

    if (revenue >= LAKH_MILESTONE_INTERVAL) {
      const lakhMark = Math.floor(revenue / LAKH_MILESTONE_INTERVAL) * LAKH_MILESTONE_INTERVAL;
      const lakhKey = `lakh_${lakhMark}`;
      if (lakhMark > 0 && !notified.has(lakhKey)) {
        saveNotified(lakhKey);
        const lakhs = lakhMark / 100000;
        fire('light');
        toast.success(`💰 ₹${lakhs} Lakh revenue milestone reached!`, { duration: 4000 });
      }
    }
  }, []);

  useEffect(() => {
    if (totalRevenue !== prevRevenue.current) {
      checkMilestones(totalRevenue, revenueGoal);
      prevRevenue.current = totalRevenue;
    }
  }, [totalRevenue, revenueGoal, checkMilestones]);

  const testMilestone = useCallback((key: string) => {
    const milestone = PERCENT_MILESTONES.find(m => m.key === key);
    if (milestone) {
      fire(milestone.confettiIntensity);
      toast.success(`${milestone.emoji} ${milestone.toastMsg} (TEST)`, { duration: 5000 });
    }
    if (key.startsWith('lakh_')) {
      const lakhs = key.split('_')[1];
      fire('light');
      toast.success(`💰 ₹${lakhs} Lakh revenue milestone reached! (TEST)`, { duration: 5000 });
    }
  }, []);

  return { testMilestone };
}
