// FILE: src/components/layout/Sidebar.tsx
import React, { useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  LayoutDashboard, Users, Columns, FolderOpen, Calendar,
  IndianRupee, BarChart2, MapPin, Share2, 
  Clock, Archive, Bell, Settings, ChevronLeft, ChevronRight, LogOut, Zap, Phone, PhoneCall, ThumbsDown
} from 'lucide-react';
import { useUIStore } from '../../store/uiStore';
import { useAlerts } from '../../hooks/useAlerts';
import { NAV_LINKS } from '../../constants/constants';
import { useAuth } from '../../context/AuthContext';
import { useSettingsStore } from '../../store/settingsStore';

const iconMap: Record<string, any> = {
  LayoutDashboard, Users, Columns, FolderOpen, Calendar,
  IndianRupee, BarChart2, MapPin, Share2, 
  Clock, Archive, Bell, Settings, Zap, Phone, PhoneCall, ThumbsDown
};

export const Sidebar: React.FC = () => {
  const { sidebarOpen, toggleSidebar } = useUIStore();
  const { profile, logout } = useAuth();
  const { alerts } = useAlerts();
  const { owner } = useSettingsStore();
  const alertCount = alerts.length;

  const [isLargeScreen, setIsLargeScreen] = React.useState(true);

  React.useEffect(() => {
    const mediaQuery = window.matchMedia('(min-width: 1024px)');
    setIsLargeScreen(mediaQuery.matches);

    const handler = (e: MediaQueryListEvent) => setIsLargeScreen(e.matches);
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  // Body scroll lock when sidebar is open on mobile
  useEffect(() => {
    if (!isLargeScreen && sidebarOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [sidebarOpen, isLargeScreen]);

  return (
    <>
      {/* Mobile Backdrop */}
      <AnimatePresence>
        {sidebarOpen && !isLargeScreen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={toggleSidebar}
            className="fixed inset-0 z-40 bg-black/60 lg:hidden pointer-events-auto"
          />
        )}
      </AnimatePresence>

      <motion.aside
        initial={false}
        animate={{ 
          width: isLargeScreen ? (sidebarOpen ? 240 : 80) : (sidebarOpen ? 260 : 0),
          x: isLargeScreen ? 0 : (sidebarOpen ? 0 : -260),
        }}
        transition={{ 
          type: 'spring', 
          damping: 30, // Increased damping for less "bouncy" and smoother feel
          stiffness: 300, // Increased stiffness for snappier start
          mass: 0.8 // Lower mass for faster movement
        }}
        className={`
          fixed left-0 top-0 z-50 h-screen flex flex-col border-r border-border-subtle bg-bg-card 
          will-change-transform shadow-2xl transition-colors
          ${!sidebarOpen && !isLargeScreen ? 'pointer-events-none' : 'pointer-events-auto'}
        `}
      >
        <div className="flex h-16 items-center justify-between px-4">
          <div className="flex items-center space-x-2">
            <img src={owner.profileImage || "/images/profile.png"} alt="Profile" className="h-8 w-8 rounded-lg object-cover shrink-0" />
            {(sidebarOpen || !isLargeScreen) && (
              <motion.span 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="font-bold text-text-primary whitespace-nowrap"
              >
                {owner.name || 'CRM'}
              </motion.span>
            )}
          </div>
        </div>

        <nav className="mt-4 flex-1 space-y-1 overflow-y-auto px-2 pb-20 custom-scrollbar">
          {NAV_LINKS.map((link) => {
            const Icon = iconMap[link.icon];
            const isAlerts = link.label === 'Alerts';

            return (
              <NavLink
                key={link.path}
                to={link.path}
                title={!sidebarOpen ? link.label : undefined}
                onClick={() => {
                  if (window.innerWidth < 1024) toggleSidebar();
                }}
                className={({ isActive }) => `
                  relative flex items-center rounded-xl px-3 py-2.5 transition-all
                  ${isActive 
                    ? 'bg-accent/10 text-accent' 
                    : 'text-text-muted hover:bg-bg-hover hover:text-text-primary'}
                  ${!sidebarOpen && isLargeScreen ? 'lg:justify-center' : ''}
                `}
              >
                <div className="relative">
                  <Icon size={20} className="shrink-0" />
                  {isAlerts && alertCount > 0 && !sidebarOpen && (
                    <span className="absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-danger text-[8px] font-bold text-white">
                      {alertCount > 9 ? '9+' : alertCount}
                    </span>
                  )}
                </div>
                {(sidebarOpen || !isLargeScreen) && (
                  <motion.span 
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="ml-3 text-sm font-medium whitespace-nowrap flex-1"
                  >
                    {link.label}
                  </motion.span>
                )}
                {(sidebarOpen || !isLargeScreen) && isAlerts && alertCount > 0 && (
                  <span className="ml-auto flex h-5 w-5 items-center justify-center rounded-full bg-danger text-[10px] font-bold text-white">
                    {alertCount}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-border-subtle">
          <div className={`flex items-center ${(!sidebarOpen && isLargeScreen) ? 'lg:justify-center' : 'space-x-3'}`}>
            <img 
              src={profile?.photoURL || `https://ui-avatars.com/api/?name=${profile?.displayName || profile?.email}&background=random`} 
              alt="Profile" 
              className="h-8 w-8 rounded-full border border-border-subtle shrink-0"
              referrerPolicy="no-referrer"
            />
            {(sidebarOpen || !isLargeScreen) && (
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-text-primary truncate">{profile?.displayName || 'User'}</p>
              </div>
            )}
            {(sidebarOpen || !isLargeScreen) && (
              <button 
                onClick={logout}
                className="p-1.5 text-text-muted hover:text-danger transition-colors"
                title="Logout"
              >
                <LogOut size={16} />
              </button>
            )}
          </div>
          {!sidebarOpen && isLargeScreen && (
            <button 
              onClick={logout}
              className="mt-4 flex w-full items-center justify-center p-2 text-text-muted hover:text-danger transition-colors lg:hidden"
            >
              <LogOut size={20} />
            </button>
          )}
        </div>

        <button
          onClick={toggleSidebar}
          className="absolute -right-4 top-20 hidden lg:flex h-8 w-8 items-center justify-center rounded-full border border-border-subtle bg-bg-card text-accent hover:bg-accent hover:text-white shadow-lg transition-all z-50"
          title={sidebarOpen ? "Collapse Sidebar" : "Expand Sidebar"}
        >
          {sidebarOpen ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
        </button>
      </motion.aside>
    </>
  );
};
