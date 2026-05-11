// FILE: src/components/dashboard/PortalActivityFeed.tsx
import React, { useEffect, useState } from 'react';
import { collection, query, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { Eye, FileText, CheckCircle2, Zap, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { formatRelativeDate } from '../../utils/dateHelpers';

interface Activity {
  id: string;
  clinicName: string;
  type: 'VISIT' | 'DOCUMENT' | 'MILESTONE' | 'PAYMENT';
  title: string;
  message: string;
  timestamp: string;
  icon?: string;
}

export const PortalActivityFeed: React.FC = () => {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(
      collection(db, 'portal_activities'),
      orderBy('timestamp', 'desc'),
      limit(3)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Activity[];
      setActivities(data);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const getIcon = (type: string) => {
    switch (type) {
      case 'VISIT': return <Eye size={16} className="text-info" />;
      case 'DOCUMENT': return <FileText size={16} className="text-warning" />;
      case 'MILESTONE': return <CheckCircle2 size={16} className="text-success" />;
      case 'PAYMENT': return <Zap size={16} className="text-accent" />;
      default: return <Clock size={16} className="text-text-muted" />;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-accent border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="relative space-y-4">
      <div className="flex items-center justify-between px-1">
        <h3 className="text-sm font-black uppercase tracking-widest text-text-primary">Portal Activity</h3>
        <div className="flex items-center space-x-1">
          <div className="h-1.5 w-1.5 animate-pulse rounded-full bg-success" />
          <span className="text-[10px] font-bold text-success uppercase">Live Sync</span>
        </div>
      </div>

      <div className="space-y-3">
        <AnimatePresence initial={false}>
          {activities.map((activity) => (
            <motion.div
              key={activity.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="group relative flex gap-4 rounded-2xl border border-white/5 bg-white/[0.02] p-4 transition-all hover:bg-white/[0.05]"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-bg-surface border border-white/5 shadow-inner transition-transform group-hover:scale-110">
                {getIcon(activity.type)}
              </div>
              
              <div className="flex flex-col space-y-1">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-xs font-black text-text-primary uppercase tracking-wider truncate">
                    {activity.clinicName}
                  </span>
                  <span className="shrink-0 text-[10px] font-bold text-text-muted">
                    {formatRelativeDate(activity.timestamp)}
                  </span>
                </div>
                <p className="text-[11px] font-medium text-text-muted leading-relaxed">
                  {activity.message}
                </p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {activities.length === 0 && (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 p-8 py-12 text-center">
            <Clock size={32} className="mb-3 text-white/10" />
            <p className="text-xs font-bold text-text-muted uppercase tracking-tighter">No recent portal activity</p>
          </div>
        )}
      </div>
    </div>
  );
};
