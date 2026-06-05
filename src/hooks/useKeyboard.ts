// FILE: src/hooks/useKeyboard.ts
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUIStore } from '../store/uiStore';

export const useKeyboard = () => {
  const navigate = useNavigate();
  const { openModal, closeModal, toggleSidebar } = useUIStore();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const isCmd = e.metaKey || e.ctrlKey;

      if (isCmd && e.key === 'k') {
        e.preventDefault();
        openModal('search');
      }

      if (isCmd && e.key === 'n') {
        e.preventDefault();
        openModal('addLead');
      }

      if (e.key === 'Escape') {
        closeModal();
      }

      if (isCmd && e.key === 'b') {
        e.preventDefault();
        toggleSidebar();
      }

      // Navigation shortcuts: G then X
      // This is a bit more complex, let's stick to simple ones for now
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [navigate, openModal, closeModal, toggleSidebar]);
};
