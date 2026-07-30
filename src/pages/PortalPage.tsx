// FILE: src/pages/PortalPage.tsx
import React, { useEffect, useState, useRef } from 'react';
import { useParams } from 'react-router-dom';
import QRCode from 'react-qr-code';
import { db } from '../lib/firebase';
import {
  doc, onSnapshot, updateDoc, arrayUnion,
  collection, query, where, getDocs
} from 'firebase/firestore';
import { Lead, PortalMilestone, PortalSatisfactionRating } from '../types';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShieldCheck, CheckCircle2, Clock, Calendar,
  Phone, MessageSquare,
  IndianRupee, Zap, Star, FileText, Image, Download,
  Lock, Users, Heart, AlertCircle, X, Sparkles, Activity
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { formatCurrency } from '../utils/calculations';
import { 
  getProgressForStatus, getGreeting, getMilestonesForStatus, 
  getAutoPortalMessage, STRATEGIST, getWhatsAppShareMessage,
  DEFAULT_MILESTONES 
} from '../utils/portalUtils';
import { useLeadsStore } from '../store/leadsStore';
import { ProjectStats } from '../components/portal/ProjectStats';
import { StrategicPortfolio } from '../components/portal/StrategicPortfolio';
import { ReferralSection } from '../components/portal/ReferralSection';
import { ClientDocumentVault } from '../components/documents/ClientDocumentVault';
import { ErrorBoundary } from '../components/ui/ErrorBoundary';


// ─── Confetti Component ───────────────────────────────────────────────────────
const Confetti: React.FC = () => {
  const colors = ['#6366f1', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#ec4899'];
  const pieces = Array.from({ length: 60 }, (_, i) => i);
  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      {pieces.map((i) => (
        <motion.div
          key={i}
          className="absolute w-2 h-2 rounded-sm"
          style={{
            backgroundColor: colors[i % colors.length],
            left: `${Math.random() * 100}%`,
            top: '-10px',
          }}
          animate={{
            y: ['0vh', '110vh'],
            x: [0, (Math.random() - 0.5) * 200],
            rotate: [0, Math.random() * 720],
            opacity: [1, 1, 0],
          }}
          transition={{
            duration: 2.5 + Math.random() * 2,
            delay: Math.random() * 1.5,
            ease: 'easeIn',
          }}
        />
      ))}
    </div>
  );
};

// ─── Progress Ring ────────────────────────────────────────────────────────────
const ProgressRing: React.FC<{ progress: number }> = ({ progress }) => {
  const [displayed, setDisplayed] = useState(0);
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (displayed / 100) * circumference;

  useEffect(() => {
    const timer = setTimeout(() => {
      let start = 0;
      const step = () => {
        start += 1;
        setDisplayed(start);
        if (start < progress) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }, 500);
    return () => clearTimeout(timer);
  }, [progress]);

  const getColor = (p: number) => {
    if (p >= 100) return '#10b981';
    if (p >= 70)  return '#f59e0b';
    if (p >= 40)  return '#8b5cf6';
    return '#6366f1';
  };

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width="128" height="128" className="-rotate-90">
        <circle cx="64" cy="64" r={radius} strokeWidth="10" stroke="rgba(255,255,255,0.08)" fill="none" />
        <motion.circle
          cx="64" cy="64" r={radius} strokeWidth="10"
          stroke={getColor(progress)}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ filter: `drop-shadow(0 0 8px ${getColor(progress)})` }}
          transition={{ duration: 1.5, ease: 'easeOut' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-black text-white">{displayed}%</span>
        <span className="text-[9px] font-bold text-white/50 uppercase tracking-widest">Complete</span>
      </div>
    </div>
  );
};

// ─── Main Portal Page ─────────────────────────────────────────────────────────
export const PortalPage: React.FC = () => {
  const { token } = useParams<{ token: string }>();
  const [lead, setLead] = useState<Lead | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [rating, setRating] = useState<number | null>(null);
  const { addPortalLog } = useLeadsStore();
  const logRef = useRef(false);
  const [ratingPhase, setRatingPhase] = useState<string | null>(null);
  const [ratingSubmitted, setRatingSubmitted] = useState(false);
  const [showExitToast, setShowExitToast] = useState(false);
  const [securityVisible, setSecurityVisible] = useState(true);
  const sessionStart = useRef(Date.now());
  const leadIdRef = useRef<string | null>(null);

  // ─── Real-time Firestore listener ──────────────────────────────────────────
  useEffect(() => {
    if (!token || !db) return;

    // Strict security: Fetch ONLY from the safe public_portals collection
    const portalRef = doc(db!, 'public_portals', token);
    
    const unsubscribe = onSnapshot(portalRef, (snap) => {
      if (snap.exists() && snap.data().portalEnabled) {
        const data = snap.data() as Lead; // Types match our SafeData struct
        setLead(data);
        leadIdRef.current = data.id;
        
        if (data.revenue >= data.dealValue && data.dealValue > 0) setShowConfetti(true);
        
        // Feature A: Elite Activity Sync
        if (!logRef.current) {
          logRef.current = true;
          
          // 🏺 Masterpiece Device Forensic Logic
          const getDeviceType = () => {
            const ua = navigator.userAgent;
            if (/(tablet|ipad|playbook|silk)|(android(?!.*mobi))/i.test(ua)) return "Tablet";
            if (/Mobile|Android|iP(hone|od)|IEMobile|BlackBerry|Kindle|Silk-Accelerated|(hpwOS)/i.test(ua)) return "Mobile";
            return "Desktop";
          };

          const getBrowserName = () => {
            const ua = navigator.userAgent;
            if (ua.includes("Chrome")) return "Chrome";
            if (ua.includes("Firefox")) return "Firefox";
            if (ua.includes("Safari") && !ua.includes("Chrome")) return "Safari";
            if (ua.includes("Edge")) return "Edge";
            return "Browser";
          };

          addPortalLog(data.id, {
            region: 'Live Trace',
            device: getDeviceType(),
            browser: getBrowserName(),
            platform: navigator.platform,
            type: 'PORTAL_VISIT',
            sectionsViewed: ['home']
          } as any);
        }

        // Feature E: Onboarding Check
        if (!data.onboardingCompleted) {
          setShowOnboarding(true);
        }
        
        const activeMilestone = (data.milestones || getMilestonesForStatus(DEFAULT_MILESTONES))
          .find(m => m.status === 'active');
        if (activeMilestone) setRatingPhase(activeMilestone.label);
        
      } else {
        // Document missing or disabled
        setError('This portal link is invalid or has expired.');
      }
      setLoading(false);
    }, (err) => {
      console.error('Portal access error:', err);
      setError('This portal link is invalid or has expired.');
      setLoading(false);
    });

    return () => {
      unsubscribe();
    };
  }, [token]);

  // ─── Hide security banner after 4s ────────────────────────────────────────
  useEffect(() => {
    const t = setTimeout(() => setSecurityVisible(false), 4000);
    return () => clearTimeout(t);
  }, []);

  // ─── Log visit on unmount ──────────────────────────────────────────────────
  useEffect(() => {
    return () => {
      if (leadIdRef.current && db && token) {
        const duration = Math.round((Date.now() - sessionStart.current) / 1000);
        const updateData = {
          portalVisitLog: arrayUnion({
            timestamp: new Date().toISOString(),
            region: 'Tamil Nadu',
            sessionDuration: duration,
            sectionsViewed: ['portal'],
          }),
          portalLastSeen: new Date().toISOString(),
        };
        // Update both the secure internal lead (blindly) and the public replica
        if (!db) return;
        updateDoc(doc(db!, 'leads', leadIdRef.current), updateData).catch(() => {});
        updateDoc(doc(db!, 'public_portals', token), updateData).catch(() => {});
      }
    };
  }, [token]);

  // ─── Exit intent ──────────────────────────────────────────────────────────
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (e.clientY <= 10) setShowExitToast(true);
    };
    document.addEventListener('mouseleave', handler);
    return () => document.removeEventListener('mouseleave', handler);
  }, []);

  // ─── Submit satisfaction rating ────────────────────────────────────────────
  const submitRating = async (score: number) => {
    setRating(score);
    setRatingSubmitted(true);
    if (!leadIdRef.current || !token) return;
    const newRating: PortalSatisfactionRating = {
      phase: ratingPhase || 'General',
      rating: score,
      timestamp: new Date().toISOString(),
    };
    const updateData = { satisfactionRatings: arrayUnion(newRating) };
    if (!db) return;
    await updateDoc(doc(db!, 'leads', leadIdRef.current), updateData).catch(() => {});
    await updateDoc(doc(db!, 'public_portals', token), updateData).catch(() => {});
  };

  // ─── Approve milestone ─────────────────────────────────────────────────────
  const approveMilestone = async (milestoneId: string) => {
    if (!lead || !leadIdRef.current || !token) return;
    const updated = (lead.milestones || []).map(m =>
      m.id === milestoneId
        ? { ...m, awaitingApproval: false, approvedAt: new Date().toISOString(), approvedSessionId: navigator.userAgent.slice(0, 20) }
        : m
    );
    const updateData = { milestones: updated };
    if (!db) return;
    await updateDoc(doc(db!, 'leads', leadIdRef.current), updateData).catch(() => {});
    await updateDoc(doc(db!, 'public_portals', token), updateData).catch(() => {});
  };

  // ─── Loading State ─────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0f] flex flex-col items-center justify-center gap-6">
        <motion.div
          animate={{ scale: [1, 1.1, 1], opacity: [0.5, 1, 0.5] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center shadow-2xl shadow-violet-500/30"
        >
          <Lock size={28} className="text-white" />
        </motion.div>
        <div className="space-y-2 text-center">
          <p className="text-white font-bold text-lg">Loading your secure portal...</p>
          <p className="text-white/30 text-sm">Encrypting your session</p>
        </div>
        <div className="w-48 h-1 bg-white/10 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-violet-500 to-indigo-500 rounded-full"
            animate={{ width: ['0%', '100%'] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
        </div>
    </div>
    );
  }

  // ─── Lock Screen Gate ───────────────────────────────────────────────────────
  if (lead?.portalLocked || (lead?.portalExpiry && new Date(lead.portalExpiry) < new Date())) {
    return (
      <div className="min-h-screen bg-[#0a0a0f] flex flex-col items-center justify-center p-6 text-center gap-8">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring' }}
          className="w-24 h-24 bg-amber-500/10 border border-amber-500/20 rounded-3xl flex items-center justify-center">
          <Lock size={40} className="text-amber-400" />
        </motion.div>
        <div className="space-y-3">
          <h1 className="text-2xl font-bold text-white">Access Paused</h1>
          <p className="text-white/40 max-w-sm">
            {lead?.portalLocked 
              ? "This portal is currently undergoing a scheduled strategy update. Please check back shortly." 
              : "This project link has expired. Please contact your strategist for a renewed access token."}
          </p>
        </div>
        <a
          href={`https://wa.me/91${STRATEGIST.whatsapp}`}
          className="flex items-center gap-2 px-6 py-3 bg-green-500/10 border border-green-500/20 text-green-400 rounded-2xl font-bold hover:bg-green-500/20 transition-all font-black uppercase tracking-widest text-[10px]"
        >
          <MessageSquare size={18} /> Contact Sanju Hardy
        </a>
      </div>
    );
  }

  // ─── Error State ───────────────────────────────────────────────────────────
  if (error || !lead) {
    return (
      <div className="min-h-screen bg-[#0a0a0f] flex flex-col items-center justify-center p-6 text-center gap-8">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring' }}
          className="w-24 h-24 bg-red-500/10 border border-red-500/20 rounded-3xl flex items-center justify-center">
          <Lock size={40} className="text-red-400" />
        </motion.div>
        <div className="space-y-3">
          <h1 className="text-2xl font-bold text-white">Portal Access Denied</h1>
          <p className="text-white/40 max-w-sm">{error || 'This portal link is invalid, expired, or has been revoked.'}</p>
        </div>
        <a
          href={`https://wa.me/91${STRATEGIST.whatsapp}`}
          className="flex items-center gap-2 px-6 py-3 bg-green-500/10 border border-green-500/20 text-green-400 rounded-2xl font-bold hover:bg-green-500/20 transition-all"
        >
          <MessageSquare size={18} /> Contact Sanju Hardy
        </a>
      </div>
    );
  }

  // ─── Data Prep ─────────────────────────────────────────────────────────────
  const safeStatus   = typeof lead.status    === 'string' ? lead.status    : '';
  const safeClinic   = typeof lead.clinicName === 'string' ? lead.clinicName : '';
  const safeDealValue  = typeof lead.dealValue === 'number' ? lead.dealValue  : 0;
  const safeRevenue    = typeof lead.revenue   === 'number' ? lead.revenue    : 0;

  const progress = getProgressForStatus(safeStatus);
  const greeting = getGreeting();
  const portalMessage = String(
    (typeof lead.portalMessage === 'string' && lead.portalMessage)
      ? lead.portalMessage
      : getAutoPortalMessage(safeStatus)
  );
  const milestones = Array.isArray(lead.milestones) && lead.milestones.length
    ? lead.milestones
    : getMilestonesForStatus(DEFAULT_MILESTONES as PortalMilestone[]);
  const activeMilestone = milestones.find(m => m.awaitingApproval);
  const isFullyPaid = safeRevenue > 0 && safeRevenue >= safeDealValue;
  const isClosed = safeStatus === 'Deal Closed';
  const balance = Math.max(0, safeDealValue - safeRevenue);
  const payPercent = safeDealValue > 0 ? Math.min(100, Math.round((safeRevenue / safeDealValue) * 100)) : 0;
  const portalUrl = `${window.location.origin}/portal/${lead.portalToken || lead.id || ''}`;
  const waShare = `https://wa.me/91${STRATEGIST.whatsapp}?text=${getWhatsAppShareMessage(safeClinic, portalUrl)}`;

  // ── Intelligent 50/50 QR Code Math ──
  let paymentTitle = '';
  let paymentAmount = 0;
  if (safeDealValue > 0 && balance > 0 && lead.showPendingBalance !== false) {
    if (safeRevenue === 0) {
      paymentTitle = 'Project Kickoff: 50% Upfront Required';
      paymentAmount = safeDealValue / 2;
    } else {
      paymentTitle = 'Final Payment Required before Launch 🛡️';
      paymentAmount = balance; // whatever remains
    }
  }

  const qrValue = lead.upiId && paymentAmount > 0 
    ? `upi://pay?pa=${lead.upiId}&pn=${encodeURIComponent(STRATEGIST.name)}&am=${paymentAmount}&cu=INR`
    : '';

  const fadeUp = (delay = 0) => ({
    initial: { opacity: 0, y: 24 },
    animate: { opacity: 1, y: 0 },
    transition: { delay, duration: 0.5, ease: 'easeOut' as const },
  });

  const emojiRatings = ['😞', '😐', '🙂', '😊', '🤩'];
  const accentColor = lead.portalPrimaryColor || '#6366f1'; // Default Indigo

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white selection:bg-white/10" style={{ '--accent-color': accentColor } as any}>
      {showConfetti && <Confetti />}

      {/* ── Feature E: Guided Onboarding Overlay ── */}
      <AnimatePresence>
        {showOnboarding && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-md flex items-center justify-center p-6"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }}
              className="max-w-md w-full rounded-3xl border border-white/10 bg-bg-card p-8 text-center space-y-6 shadow-2xl"
            >
              <div className="w-20 h-20 mx-auto rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center shadow-2xl shadow-violet-500/20">
                <Sparkles size={40} className="text-white animate-pulse" />
              </div>
              <div className="space-y-2">
                <h2 className="text-2xl font-black text-white uppercase tracking-tighter">Your Elite Dashboard is Ready</h2>
                <p className="text-sm text-white/40 leading-relaxed">
                  Welcome{typeof lead.doctorName === 'string' && lead.doctorName ? `, Dr. ${lead.doctorName}` : ''}. We've built this private portal to give you 100% transparency on your growth journey.
                  View stats, download assets, and track our progress live.
                </p>
              </div>
              <Button 
                onClick={async () => {
                    setShowOnboarding(false);
                    if (!db) return;
                    await updateDoc(doc(db!, 'leads', leadIdRef.current!), { onboardingCompleted: true }).catch(() => {});
                    await updateDoc(doc(db!, 'public_portals', token!), { onboardingCompleted: true }).catch(() => {});
                }}
                className="w-full h-14 rounded-2xl font-black uppercase tracking-widest text-white shadow-xl"
                style={{ backgroundColor: accentColor }}
              >
                Let's Build 🚀
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Exit Toast ── */}
      <AnimatePresence>
        {showExitToast && (
          <motion.div
            initial={{ opacity: 0, y: 80 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 80 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-4 px-5 py-3 bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl shadow-2xl max-w-sm w-[90vw]"
          >
            <MessageSquare size={18} className="text-green-400 shrink-0" />
            <p className="text-sm text-white/90 flex-1">Questions? WhatsApp us — we reply within 2 hours.</p>
            <div className="flex gap-2 shrink-0">
              <a href={`https://wa.me/91${STRATEGIST.whatsapp}`}
                className="px-3 py-1 bg-green-500/20 text-green-400 text-xs font-bold rounded-xl border border-green-500/30 hover:bg-green-500/30 transition-all">
                Message
              </a>
              <button onClick={() => setShowExitToast(false)} className="text-white/30 hover:text-white/60">
                <X size={14} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Security Banner ── */}
      <AnimatePresence>
        {securityVisible && (
          <motion.div
            initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
            className="fixed top-0 left-0 right-0 z-40 flex items-center justify-center gap-2 py-2 bg-emerald-500/10 border-b border-emerald-500/20 backdrop-blur-xl"
          >
            <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: 2, duration: 0.4 }}>
              <ShieldCheck size={16} className="text-emerald-400" />
            </motion.div>
            <p className="text-xs text-emerald-300 font-bold">This portal is encrypted and privately secured — only you can access this link</p>
          </motion.div>
        )}
      </AnimatePresence>

      <ErrorBoundary componentName="Portal Main Dashboard">
        <div className="max-w-2xl mx-auto px-4 py-8 pt-16 space-y-5 pb-16">

        {/* ── Welcome Header ── */}
        <motion.div {...fadeUp(0)} className="space-y-5">
          <div className="flex items-center gap-2">
            <div className="px-3 py-1 bg-violet-500/10 border border-violet-500/20 rounded-full flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 bg-violet-400 rounded-full animate-pulse" />
              <span className="text-[10px] font-bold text-violet-300 uppercase tracking-widest">Secured Client Portal</span>
            </div>
            <div className="px-3 py-1 bg-white/5 border border-white/10 rounded-full flex items-center gap-1.5">
              <Users size={10} className="text-white/40" />
              <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Founder-Led Service</span>
            </div>
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-white">
              {greeting.text}, <span className="bg-gradient-to-r from-violet-400 to-indigo-400 bg-clip-text text-transparent">{safeClinic}</span> {greeting.emoji}
            </h1>
            <p className="text-white/40 text-sm mt-1">Your private project dashboard · Updated live · 🔒 Secure</p>
          </div>

          {/* 🏺 Founder Personalized Welcome (Video/Note) */}
          <ErrorBoundary componentName="Founder Welcome Section">
            {(lead.portalVideoUrl || lead.portalPersonalNote) && (
              <div className="rounded-3xl border border-white/10 bg-white/[0.03] overflow-hidden shadow-2xl">
                {lead.portalVideoUrl && (
                  <div className="aspect-video w-full bg-black/40">
                    <iframe 
                      src={typeof lead.portalVideoUrl === 'string' && lead.portalVideoUrl.includes('youtube.com') 
                        ? lead.portalVideoUrl.replace('watch?v=', 'embed/') 
                        : String(lead.portalVideoUrl || '')}
                      className="w-full h-full border-0"
                      allowFullScreen
                    />
                  </div>
                )}
                {lead.portalPersonalNote && (
                  <div className="p-5 flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl bg-violet-600 flex items-center justify-center font-black text-white shrink-0 shadow-lg shadow-violet-500/20">S</div>
                    <div>
                      <p className="text-[10px] font-black text-violet-400 uppercase tracking-widest mb-1">Founder's Personal Message</p>
                      <p className="text-sm text-white/80 leading-relaxed italic">"{typeof lead.portalPersonalNote === 'string' ? lead.portalPersonalNote : (typeof lead.portalPersonalNote === 'object' && lead.portalPersonalNote !== null ? JSON.stringify(lead.portalPersonalNote) : String(lead.portalPersonalNote || ''))}"</p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </ErrorBoundary>
        </motion.div>


        {/* ── Animated Status Banner ── */}
        <motion.div {...fadeUp(0.1)}
          className="relative overflow-hidden rounded-3xl border border-violet-500/20 bg-gradient-to-br from-violet-900/40 via-indigo-900/30 to-violet-900/20 p-5"
        >
          <motion.div
            className="absolute inset-0 bg-gradient-to-r from-violet-600/10 via-indigo-500/10 to-violet-600/10"
            animate={{ x: ['-100%', '100%'] }}
            transition={{ repeat: Infinity, duration: 3, ease: 'linear' }}
          />
          <div className="relative flex items-start gap-3">
            <div className="w-8 h-8 bg-violet-500/20 border border-violet-500/30 rounded-xl flex items-center justify-center shrink-0 mt-0.5">
              <MessageSquare size={16} className="text-violet-400" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-violet-400 uppercase tracking-widest mb-1">Message from Sanju</p>
              <motion.p
                className="text-sm text-white/90 leading-relaxed"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5, duration: 1 }}
              >
                {String(portalMessage || '').split('\n').map((line, i) => (
                  <span key={i}>{line}<br /></span>
                ))}
              </motion.p>
            </div>
          </div>
        </motion.div>

        {/* ── Feature C: Project Intelligence Stats ── */}
        <motion.div {...fadeUp(0.15)}>
          <Card className="border border-white/10 bg-white/[0.02] p-6">
            <ProjectStats lead={lead} accentColor={accentColor} />
          </Card>
        </motion.div>

        {/* ── Phase Approval Gate ── */}
        {activeMilestone && (
          <motion.div {...fadeUp(0.2)}
            className="rounded-3xl border-2 border-amber-500/40 bg-amber-500/5 p-5 space-y-4"
            animate={{ boxShadow: ['0 0 0 rgba(245,158,11,0)', '0 0 20px rgba(245,158,11,0.15)', '0 0 0 rgba(245,158,11,0)'] }}
            transition={{ repeat: Infinity, duration: 2 }}
          >
            <div className="flex items-center gap-2">
              <AlertCircle size={18} className="text-amber-400" />
              <p className="font-bold text-amber-300">Your Approval Needed</p>
            </div>
            <p className="text-sm text-white/70 leading-relaxed">
              The <strong className="text-white">{typeof activeMilestone.label === 'string' ? activeMilestone.label : String(activeMilestone.label || '')}</strong> phase is complete. Please review and approve so we can move forward.
            </p>
            <button
              onClick={() => approveMilestone(activeMilestone.id)}
              className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-black font-black rounded-2xl text-sm flex items-center justify-center gap-2 transition-all active:scale-95"
            >
              <CheckCircle2 size={18} /> I Approve — Let's Proceed
            </button>
          </motion.div>
        )}

        {/* ── Milestone Checklist ── */}
        <motion.div {...fadeUp(0.2)} className="rounded-3xl bg-white/[0.02] border border-white/10 p-5 space-y-1">
          <p className="text-[10px] font-bold text-white/30 uppercase tracking-widest mb-4">Project Milestones</p>
          {milestones.map((m, i) => (
            <motion.div key={m.id}
              initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 + i * 0.08, duration: 0.4 }}
              className={`flex items-center gap-3 py-3 px-4 rounded-2xl transition-all ${
                m.status === 'active' ? 'bg-violet-500/10 border border-violet-500/20' :
                m.status === 'done'   ? 'opacity-70' : 'opacity-30'
              }`}
            >
              <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 text-xs font-black ${
                m.status === 'done'   ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
                m.status === 'active' ? 'bg-violet-500/20 text-violet-400 border border-violet-500/30 animate-pulse' :
                'bg-white/5 text-white/20 border border-white/10'
              }`}>
                {m.status === 'done' ? <CheckCircle2 size={14} /> : m.status === 'active' ? <Zap size={12} /> : i + 1}
              </div>
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-bold truncate ${m.status === 'active' ? 'text-white' : m.status === 'done' ? 'text-white/60' : 'text-white/25'}`}>
                  {typeof m.label === 'string' ? m.label : String(m.label || '')}
                </p>
                {m.date && m.status !== 'pending' && (
                  <p className="text-[10px] text-white/20 mt-1">{new Date(m.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                )}
              </div>
              {m.status === 'active' && (
                <span className="text-[9px] font-black text-violet-400 bg-violet-500/10 border border-violet-500/20 px-2 py-0.5 rounded-full uppercase tracking-widest shrink-0">
                  In Progress
                </span>
              )}
              {m.approvedAt && (
                <CheckCircle2 size={14} className="text-emerald-400 shrink-0" />
              )}
            </motion.div>
          ))}
        </motion.div>

        {/* ── Activity Feed ── */}
        {(lead.showActivityFeed !== false) && Array.isArray(lead.activityFeed) && lead.activityFeed.length > 0 && (
          <motion.div {...fadeUp(0.25)} className="rounded-3xl bg-white/[0.02] border border-white/10 p-5 space-y-4">
            <div className="flex items-center gap-2">
              <motion.div className="w-2 h-2 bg-emerald-400 rounded-full"
                animate={{ opacity: [1, 0.3, 1] }} transition={{ repeat: Infinity, duration: 1.5 }} />
              <p className="text-[10px] font-bold text-white/30 uppercase tracking-widest">Live Updates from Your Strategist</p>
            </div>
            <div className="space-y-3">
              {[...lead.activityFeed].reverse().map((entry, i) => (
                <motion.div key={entry.id}
                  initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.06 }}
                  className="flex items-start gap-3 py-2"
                >
                  <div className="w-7 h-7 bg-white/5 border border-white/10 rounded-xl flex items-center justify-center text-sm shrink-0">
                    {typeof entry.icon === 'string' ? entry.icon : <Activity size={14} className="text-white/30" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-white/90">{typeof entry.title === 'string' ? entry.title : (typeof entry.title === 'object' && entry.title !== null ? JSON.stringify(entry.title) : String(entry.title || ''))}</p>
                    <p className="text-xs text-white/40 mt-0.5">{typeof entry.description === 'string' ? entry.description : (typeof entry.description === 'object' && entry.description !== null ? JSON.stringify(entry.description) : String(entry.description || ''))}</p>
                    <p className="text-[10px] text-white/20 mt-1">
                      {new Date(entry.timestamp).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* ── Financial Overview ── */}
        {(lead.showDealValue !== false || lead.showPendingBalance !== false) && (
          <motion.div {...fadeUp(0.3)} className="rounded-3xl bg-white/[0.02] border border-white/10 p-5 space-y-4">
            <div className="flex items-center gap-2">
              <IndianRupee size={14} className="text-white/30" />
              <p className="text-[10px] font-bold text-white/30 uppercase tracking-widest">Financial Overview</p>
            </div>

            {isFullyPaid ? (
              <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                className="text-center py-4 space-y-2">
                <div className="text-3xl">🎉</div>
                <p className="text-lg font-black text-emerald-400">Fully Settled — Thank You!</p>
                <p className="text-sm text-white/40">Your commitment means everything. We're giving our best!</p>
              </motion.div>
            ) : (
              <div className="space-y-3">
                {lead.showDealValue !== false && (
                  <div className="flex justify-between items-center px-4 py-3 bg-white/5 rounded-2xl">
                    <span className="text-sm text-white/50">Total Value</span>
                    <span className="font-black text-white text-lg">{formatCurrency(safeDealValue)}</span>
                  </div>
                )}
                <div className="flex justify-between items-center px-4 py-3 bg-emerald-500/5 border border-emerald-500/10 rounded-2xl">
                  <span className="text-sm text-white/50">✅ You've Paid</span>
                  <span className="font-black text-emerald-400 text-lg">{formatCurrency(safeRevenue)}</span>
                </div>
                {/* Payment progress bar */}
                <div className="px-4 py-1">
                  <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                    <motion.div
                      className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${payPercent}%` }}
                      transition={{ duration: 1.2, delay: 0.4, ease: 'easeOut' }}
                    />
                  </div>
                  <p className="text-right text-[10px] text-white/20 mt-1">{payPercent}% paid</p>
                </div>
                {lead.showPendingBalance !== false && balance > 0 && (
                  <div className="flex justify-between items-center px-4 py-3 bg-amber-500/5 border border-amber-500/10 rounded-2xl">
                    <span className="text-sm text-white/50">⏳ Balance Remaining</span>
                    <span className="font-black text-amber-400 text-lg">{formatCurrency(balance)}</span>
                  </div>
                )}
                
                {/* ── Intelligent 50/50 QR Code ── */}
                {qrValue && lead.showPendingBalance !== false && (() => {
                  const SafeQRCode: any = (QRCode as any)?.default || QRCode;
                  return (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                      className="mt-6 p-6 rounded-3xl border-2 border-emerald-500/30 bg-emerald-500/5 flex flex-col items-center justify-center text-center space-y-4">
                      <p className="font-black text-emerald-400 text-lg">{paymentTitle}</p>
                      <div className="p-3 bg-white rounded-2xl shadow-xl shadow-emerald-500/20">
                        <SafeQRCode value={qrValue} size={160} level="H" />
                      </div>
                      <p className="text-xs text-white/60 leading-relaxed font-medium">
                        Scan with Google Pay, PhonePe, or Paytm.<br/>
                        <span className="text-white/40 font-normal">Amount ({formatCurrency(paymentAmount)}) is auto-filled.</span>
                      </p>
                    </motion.div>
                  );
                })()}
              </div>
            )}
          </motion.div>
        )}

        {/* ── Satisfaction Rating ── */}
        {ratingPhase && !ratingSubmitted && (
          <motion.div {...fadeUp(0.3)} className="rounded-3xl bg-white/[0.02] border border-white/10 p-5 space-y-4 text-center">
            <p className="text-sm font-bold text-white/70">How was the <span className="text-white">{typeof ratingPhase === 'string' ? ratingPhase : String(ratingPhase || '')}</span>?</p>
            <div className="flex justify-center gap-4">
              {emojiRatings.map((emoji, i) => (
                <motion.button key={i} whileHover={{ scale: 1.3 }} whileTap={{ scale: 0.9 }}
                  onClick={() => submitRating(i + 1)}
                  className="text-2xl sm:text-3xl transition-all"
                >{emoji}</motion.button>
              ))}
            </div>
            <button onClick={() => setRatingSubmitted(true)} className="text-xs text-white/20 hover:text-white/40">Skip</button>
          </motion.div>
        )}
        {ratingSubmitted && rating && (
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
            className="rounded-3xl bg-emerald-500/5 border border-emerald-500/20 p-4 text-center">
            <p className="text-sm text-emerald-400 font-bold">Thank you for your feedback! {emojiRatings[(rating || 1) - 1]}</p>
          </motion.div>
        )}

        {/* ── Your Strategist ── */}
        <motion.div {...fadeUp(0.35)} className="rounded-3xl bg-white/[0.02] border border-white/10 p-5 space-y-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-gradient-to-br from-violet-600 to-indigo-600 rounded-2xl flex items-center justify-center text-2xl font-black text-white shadow-lg shadow-violet-500/20 shrink-0">
              S
            </div>
            <div>
              <p className="font-black text-white">{STRATEGIST.name}</p>
              <p className="text-sm text-white/40">{STRATEGIST.title}</p>
              <p className="text-xs text-white/20 mt-0.5">📅 Available {STRATEGIST.workingHours}</p>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <a href={`https://wa.me/91${STRATEGIST.whatsapp}`} target="_blank" rel="noopener noreferrer"
              className="flex flex-col items-center gap-1.5 py-3 bg-green-500/10 border border-green-500/20 rounded-2xl text-green-400 hover:bg-green-500/20 active:scale-95 transition-all">
              <MessageSquare size={18} />
              <span className="text-[10px] font-bold">WhatsApp</span>
            </a>
            <a href={`tel:+91${STRATEGIST.whatsapp}`}
              className="flex flex-col items-center gap-1.5 py-3 bg-blue-500/10 border border-blue-500/20 rounded-2xl text-blue-400 hover:bg-blue-500/20 active:scale-95 transition-all">
              <Phone size={18} />
              <span className="text-[10px] font-bold">Call</span>
            </a>
            <a href={`https://wa.me/91${STRATEGIST.whatsapp}?text=${encodeURIComponent(`Hi Sanju, I have a question about my project.`)}`}
              target="_blank" rel="noopener noreferrer"
              className="flex flex-col items-center gap-1.5 py-3 bg-violet-500/10 border border-violet-500/20 rounded-2xl text-violet-400 hover:bg-violet-500/20 active:scale-95 transition-all">
              <MessageSquare size={18} />
              <span className="text-[10px] font-bold">Message</span>
            </a>
          </div>
        </motion.div>

        {/* ── Feature B: Secure Document Vault ── */}
        <ErrorBoundary componentName="Document Vault">
          <motion.div {...fadeUp(0.3)}>
            <ClientDocumentVault 
              documents={(Array.isArray(lead.documents) ? lead.documents : []).filter((d: any) => {
                const isVisible = d && d.name && (d.showInPortal !== false);
                return isVisible;
              })}
              accentColor={accentColor}
              leadId={lead.id || ''}
              activities={Array.isArray((lead as any).documentActivity) ? (lead as any).documentActivity : []}
            />
          </motion.div>
        </ErrorBoundary>

        {/* ── Feature J: Viral Referral Engine ── */}
        <ErrorBoundary componentName="Referral Engine">
          <motion.div {...fadeUp(0.35)}>
            <ReferralSection 
              clinicName={safeClinic} 
              referralCode={(typeof lead.id === 'string' ? lead.id : String(lead.id || '')).slice(-6).toUpperCase()} 
              accentColor={accentColor} 
            />
          </motion.div>
        </ErrorBoundary>

        {/* ── Feature I: Strategic Portfolio Gallery ── */}
        {(lead.showPortfolio !== false) && (
          <ErrorBoundary componentName="Strategic Portfolio">
            <motion.div {...fadeUp(0.4)}>
              <StrategicPortfolio accentColor={accentColor} />
            </motion.div>
          </ErrorBoundary>
        )}

        {/* ── Masterpiece Footer ── */}
        <motion.div {...fadeUp(0.5)} className="text-center space-y-6 pt-12">
          <div className="flex flex-wrap justify-center gap-3">
            {['🔒 256-bit Encrypted', '✅ Strategy Verified', '🏆 Founder-Led', '📋 Real-time Sync'].map((badge) => (
              <span key={badge} className="text-[9px] font-black text-white/20 px-4 py-2 border border-white/5 rounded-full bg-white/[0.01] uppercase tracking-widest">
                {badge}
              </span>
            ))}
          </div>
          <div className="space-y-2">
            <p className="text-xs font-black text-white/20 uppercase tracking-[0.3em]">Proprietary Masterpiece Protocol</p>
            <p className="text-[10px] text-white/10 font-bold uppercase">© {new Date().getFullYear()} {STRATEGIST.name} • {STRATEGIST.city} • Verified Strategy</p>
          </div>
        </motion.div>

      </div>
        </ErrorBoundary>
    </div>
  );
};

export default PortalPage;

