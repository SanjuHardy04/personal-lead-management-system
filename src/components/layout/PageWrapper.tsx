// FILE: src/components/layout/PageWrapper.tsx
import React from 'react';
import { motion } from 'framer-motion';

interface PageWrapperProps {
  children: React.ReactNode;
  title?: string;
}

export const PageWrapper: React.FC<PageWrapperProps> = ({ children, title }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ 
        duration: 0.4, 
        ease: [0.22, 1, 0.36, 1], // Custom cubic-bezier for a more premium feel
      }}
      className="h-full w-full will-change-transform"
    >
      {title && (
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-text-primary tracking-tight">{title}</h1>
        </div>
      )}
      {children}
    </motion.div>
  );
};
