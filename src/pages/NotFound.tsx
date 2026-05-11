// FILE: src/pages/NotFound.tsx
import React from 'react';
import { PageWrapper } from '../components/layout/PageWrapper';
import { Button } from '../components/ui/Button';
import { useNavigate } from 'react-router-dom';
import { Ghost } from 'lucide-react';

export const NotFound: React.FC = () => {
  const navigate = useNavigate();

  return (
    <PageWrapper>
      <div className="flex h-[calc(100vh-160px)] flex-col items-center justify-center space-y-6 text-center">
        <div className="text-accent animate-bounce">
          <Ghost size={64} />
        </div>
        <div className="space-y-2">
          <h2 className="text-4xl font-bold text-text-primary">404</h2>
          <p className="text-text-muted">The page you're looking for doesn't exist.</p>
        </div>
        <Button onClick={() => navigate('/')}>Back to Dashboard</Button>
      </div>
    </PageWrapper>
  );
};
