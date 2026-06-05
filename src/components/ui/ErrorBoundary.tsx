import React, { ErrorInfo, ReactNode } from 'react';
import { Button } from './Button';
import { ShieldAlert, RefreshCw, Zap, Bot } from 'lucide-react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  componentName?: string;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
    };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error(`🔴 CRITICAL ENGINE FAILURE [${this.props.componentName || 'Unknown'}]:`, error, errorInfo);
    
    // 📢 MASTERPIECE SURVEILLANCE: Telegram Error Pulse
    try {
      const message = `🚨 *CRITICAL SYSTEM FAILURE* \n\nBoss, the engine just encountered a major error in *${this.props.componentName || 'Global App Shell'}*.\n\nError: *${error.message}*\n\nInvestigate immediately: [Dashboard](${window.location.origin}/)`;
      
      fetch('/api/notify/telegram', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message })
      }).catch(err => console.error('Telegram notification error:', err));
    } catch (err) {
      console.error('Telegram error reporting failed:', err);
    }
  }

  handleMasterReset = () => {
    localStorage.clear();
    window.location.href = '/';
  };

  render() {
    const { hasError, error } = this.state;
    const { fallback, children, componentName } = this.props;

    if (hasError) {
      if (fallback) return fallback;

      return (
        <div className="min-h-screen bg-[#0a0a0f] flex flex-col items-center justify-center p-8 text-center gap-8 relative overflow-hidden">
          {/* Animated Background Pulse */}
          <div className="absolute inset-0 bg-red-500/5 animate-pulse" />
          
          <div className="relative space-y-6 max-w-lg">
            <div className="w-24 h-24 mx-auto rounded-3xl bg-red-500/10 border border-red-500/20 flex items-center justify-center shadow-2xl shadow-red-500/20">
              <ShieldAlert size={40} className="text-red-400" />
            </div>
            
            <div className="space-y-3">
              <h1 className="text-3xl font-black text-white uppercase tracking-tighter">System Re-integrating</h1>
              <p className="text-red-400 font-bold text-sm tracking-widest uppercase opacity-80">Relaunching Secure Engine Protocols</p>
              <p className="text-white/40 text-[11px] leading-relaxed italic max-w-sm mx-auto">
                "An unexpected runtime divergence occurred. High-priority logs have been sent to the Founder for forensic analysis."
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 text-left font-mono text-[10px] text-white/30 truncate">
               <span className="text-red-400">Error:</span> {error?.message || 'Generic Masterpiece Exception'}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Button
                variant="primary"
                className="h-12 rounded-xl bg-violet-600 hover:bg-violet-500 font-black uppercase tracking-widest text-[10px]"
                onClick={() => window.location.reload()}
              >
                <RefreshCw size={14} className="mr-2" /> Relaunch UI
              </Button>
              <Button
                variant="outline"
                className="h-12 rounded-xl border-white/10 hover:bg-white/5 font-black uppercase tracking-widest text-[10px]"
                onClick={this.handleMasterReset}
              >
                <Zap size={14} className="mr-2" /> Master Reset
              </Button>
            </div>

            <div className="flex items-center justify-center space-x-2 text-[10px] font-bold text-white/20 uppercase tracking-widest">
                <Bot size={12} />
                <span>AI-Safety Guard Active</span>
            </div>
          </div>
        </div>
      );
    }

    return children;
  }
}
