// FILE: src/components/layout/Header.tsx
import React from 'react';
import { useLocation } from 'react-router-dom';
import { Search, Plus, Bell, Moon, Sun, Menu } from 'lucide-react';
import { Button } from '../ui/Button';
import { useUIStore } from '../../store/uiStore';
import { useSettingsStore } from '../../store/settingsStore';
import { useAlerts } from '../../hooks/useAlerts';
import { NAV_LINKS } from '../../constants/constants';

export const Header: React.FC = () => {
  const location = useLocation();
  const { openModal, sidebarOpen, toggleSidebar } = useUIStore();
  const { theme, setTheme } = useSettingsStore();
  const { unreadCount } = useAlerts();
const activeLink = NAV_LINKS.find(link => link.path === location.pathname) || { label: 'Dashboard' };

  return (
    <header 
      className={`
        fixed top-0 right-0 z-30 flex h-16 items-center justify-between border-b border-border-subtle bg-bg-app/80 backdrop-blur-md px-4 md:px-6 transition-all
        ${sidebarOpen ? 'lg:left-[240px]' : 'lg:left-[80px]'} left-0
      `}
    >
      <div className="flex items-center space-x-3 md:space-x-4">
        <Button 
          variant="ghost" 
          size="icon" 
          className="lg:hidden flex"
          onClick={toggleSidebar}
        >
          <Menu size={20} />
        </Button>
        <h1 className="text-lg md:text-xl font-bold text-text-primary truncate max-w-[150px] md:max-w-none">
          {activeLink.label}
        </h1>
      </div>

      <div className="flex items-center space-x-2 md:space-x-4">
        <div className="relative hidden lg:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" size={16} />
          <input
            type="text"
            placeholder="Quick search (Cmd+K)"
            className="h-9 w-48 xl:w-64 rounded-lg border border-border-subtle bg-bg-card pl-10 pr-4 text-sm text-text-primary focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
            onClick={() => openModal('search')}
            readOnly
          />
        </div>

<Button variant="ghost" size="icon" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
          {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
        </Button>

        <Button variant="ghost" size="icon" className="relative hidden sm:flex" onClick={() => window.location.href='/alerts'}>
          <Bell size={20} />
          {unreadCount > 0 && (
            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-danger animate-pulse" />
          )}
        </Button>

        <Button onClick={() => openModal('addLead')} className="px-3 md:px-4">
          <Plus size={18} className="sm:mr-2" />
          <span className="hidden sm:inline">Add Lead</span>
        </Button>
      </div>
    </header>
  );
};
