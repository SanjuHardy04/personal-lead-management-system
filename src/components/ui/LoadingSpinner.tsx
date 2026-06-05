// FILE: src/components/ui/LoadingSpinner.tsx
import React from 'react';

export const LoadingSpinner: React.FC<{ size?: number; className?: string }> = ({ 
  size = 24, 
  className = '' 
}) => {
  return (
    <div className={`flex items-center justify-center ${className}`}>
      <div 
        className="animate-spin rounded-full border-2 border-accent/20 border-t-accent"
        style={{ width: size, height: size }}
      />
    </div>
  );
};
