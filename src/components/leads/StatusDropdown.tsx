// FILE: src/components/leads/StatusDropdown.tsx
import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { STAGES, STAGE_COLORS } from '../../constants/constants';
import { useLeadsStore } from '../../store/leadsStore';
import { ChevronDown, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface StatusDropdownProps {
  leadId: string;
  currentStatus: string;
}

export const StatusDropdown: React.FC<StatusDropdownProps> = ({ leadId, currentStatus }) => {
  const { updateStatus } = useLeadsStore();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const [coords, setCoords] = useState({ top: 0, left: 0, width: 0 });
  
  const colors = STAGE_COLORS[currentStatus] || { bg: 'rgba(255,255,255,0.05)', text: '#777', border: 'rgba(255,255,255,0.1)' };

  // Calculate position when opening
  const updateCoords = () => {
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      setCoords({
        top: rect.bottom,
        left: rect.left,
        width: rect.width
      });
    }
  };

  useEffect(() => {
    if (isOpen) {
      updateCoords();
      window.addEventListener('scroll', updateCoords, true);
      window.addEventListener('resize', updateCoords);
    }
    return () => {
      window.removeEventListener('scroll', updateCoords, true);
      window.removeEventListener('resize', updateCoords);
    };
  }, [isOpen]);

  // Click away listener
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        // Also check if the click was on the portal menu
        const portalMenu = document.getElementById('status-portal-menu');
        if (portalMenu && portalMenu.contains(event.target as Node)) return;
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  const handleSelect = (stageId: string) => {
    updateStatus(leadId, stageId);
    setIsOpen(false);
  };

  return (
    <div className="relative" ref={containerRef}>
      <button 
        onClick={(e) => {
          e.stopPropagation();
          setIsOpen(!isOpen);
        }}
        className={`
          flex items-center justify-between w-full min-w-[140px] h-9 rounded-xl border px-4 text-[10px] font-black uppercase tracking-widest cursor-pointer transition-all active:scale-95
          ${isOpen ? 'ring-2 ring-accent ring-offset-2 ring-offset-bg-card' : ''}
        `}
        style={{ 
          backgroundColor: colors.bg, 
          color: colors.text, 
          borderColor: isOpen ? 'var(--accent)' : colors.border,
          boxShadow: isOpen ? `0 0 20px -5px ${colors.bg}` : 'none'
        }}
      >
        <span className="truncate">{currentStatus}</span>
        <ChevronDown size={14} className={`ml-2 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
      </button>
      
      {isOpen && createPortal(
        <div id="status-portal-menu" className="fixed inset-0 z-[9999] pointer-events-none overflow-hidden">
          <AnimatePresence>
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: -10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -10 }}
              transition={{ duration: 0.15, ease: 'easeOut' }}
              className="fixed pointer-events-auto z-[9999] w-64 rounded-2xl border border-white/10 bg-bg-card/95 backdrop-blur-2xl p-2 shadow-[0_20px_50px_rgba(0,0,0,0.5)] flex flex-col gap-1 ring-1 ring-white/5"
              style={{ 
                top: coords.top + 8, 
                left: coords.left,
                maxHeight: '300px'
              }}
            >
              <div className="px-2 py-1 mb-1 border-b border-white/5">
                <p className="text-[10px] font-black text-text-muted uppercase tracking-widest leading-none">Select Status</p>
              </div>
              
              <div className="overflow-y-auto no-scrollbar space-y-0.5">
                {STAGES.map((stage) => {
                  const isSelected = currentStatus === stage.id;
                  const stageColor = STAGE_COLORS[stage.id]?.bg || 'transparent';
                  
                  return (
                    <button
                      key={stage.id}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSelect(stage.id);
                      }}
                      className={`
                        w-full flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left text-[11px] font-bold transition-all group
                        ${isSelected ? 'bg-accent/10 text-accent' : 'text-text-muted hover:bg-white/5 hover:text-text-primary'}
                      `}
                    >
                      <div className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: stageColor }} />
                        <span>{stage.label}</span>
                      </div>
                      {isSelected && <Check size={14} className="text-accent" />}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>,
        document.body
      )}
    </div>
  );
};
