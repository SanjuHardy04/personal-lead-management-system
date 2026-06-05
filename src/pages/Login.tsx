import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LogIn, ShieldCheck, Lock, Loader2, AlertCircle } from 'lucide-react';
import { signInWithGoogle, signInWithGoogleRedirect, getGoogleRedirectResult } from '../lib/firebase';
import { Button } from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

// Map Firebase Auth error codes to human-readable messages
function getAuthErrorMessage(code: string): string {
  switch (code) {
    case 'auth/popup-blocked':
      return 'Your browser blocked the sign-in popup. Redirecting you now…';
    case 'auth/popup-closed-by-user':
      return 'Sign-in window was closed. Please try again.';
    case 'auth/cancelled-popup-request':
      return ''; // Silent — user just opened another popup
    case 'auth/network-request-failed':
      return 'Network error. Please check your internet connection and try again.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a moment and try again.';
    case 'auth/user-disabled':
      return 'This account has been disabled. Please contact the administrator.';
    case 'auth/account-exists-with-different-credential':
      return 'An account already exists with a different sign-in method.';
    default:
      return `Sign-in failed (${code}). Please try again or contact support.`;
  }
}

export const Login: React.FC = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  // ── Redirect if already authenticated ──
  useEffect(() => {
    if (!loading && user) {
      navigate('/', { replace: true });
    }
  }, [user, loading, navigate]);

  // ── Handle redirect-flow result on page load ──
  // (fires when the user returns to the page after signInWithRedirect)
  useEffect(() => {
    const handleRedirectResult = async () => {
      try {
        const result = await getGoogleRedirectResult();
        if (result?.user) {
          toast.success('Signed in successfully!');
        }
      } catch (err: any) {
        const code: string = err?.code || '';
        const msg = getAuthErrorMessage(code);
        if (msg) setLoginError(msg);
      }
    };
    handleRedirectResult();
  }, []);

  const handleLogin = async () => {
    setIsLoggingIn(true);
    setLoginError(null);

    try {
      await signInWithGoogle();
      toast.success('Signed in successfully!');
    } catch (err: any) {
      const code: string = err?.code || '';

      if (code === 'auth/popup-blocked') {
        // Automatically fall back to redirect flow
        setLoginError(getAuthErrorMessage(code));
        toast.loading('Redirecting to Google sign-in…', { id: 'redirect' });
        try {
          await signInWithGoogleRedirect();
          // Page will navigate away — no further action needed here
          return;
        } catch (redirectErr: any) {
          toast.dismiss('redirect');
          setLoginError('Redirect sign-in failed. Please try a different browser.');
        }
      } else if (code === 'auth/cancelled-popup-request') {
        // Silent — user opened multiple popups
      } else if (code === 'auth/popup-closed-by-user') {
        setLoginError(getAuthErrorMessage(code));
      } else {
        const msg = getAuthErrorMessage(code);
        setLoginError(msg);
        console.error('Login error:', code, err?.message);
      }
    } finally {
      setIsLoggingIn(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg-app flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full bg-bg-card border border-border-subtle rounded-3xl p-8 shadow-2xl text-center space-y-8"
      >
        <div className="flex justify-center">
          <div className="h-20 w-20 bg-accent/10 rounded-full flex items-center justify-center">
            <Lock className="text-accent" size={40} />
          </div>
        </div>

        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-text-primary tracking-tight">Secure CRM</h1>
          <p className="text-text-muted">Please sign in to access your dashboard.</p>
        </div>

        <div className="space-y-4">
          {loginError && (
            <div className="flex items-start gap-3 p-4 bg-danger/10 border border-danger/20 rounded-2xl text-left">
              <AlertCircle size={18} className="text-danger mt-0.5 shrink-0" />
              <p className="text-sm text-danger leading-relaxed">{loginError}</p>
            </div>
          )}

          <Button
            onClick={handleLogin}
            disabled={isLoggingIn || loading}
            className="w-full py-6 text-lg font-semibold flex items-center justify-center gap-3"
          >
            {isLoggingIn ? (
              <>
                <Loader2 size={20} className="animate-spin" />
                Signing in…
              </>
            ) : (
              <>
                <LogIn size={20} />
                Sign in with Google
              </>
            )}
          </Button>

          <div className="flex items-center justify-center gap-2 text-xs text-text-dim uppercase tracking-widest">
            <ShieldCheck size={14} />
            Enterprise Security Enabled
          </div>
        </div>

        <div className="pt-4 border-t border-border-subtle">
          <p className="text-xs text-text-muted leading-relaxed">
            Access is restricted to authorized personnel only.{' '}
            New accounts require administrator approval.
          </p>
        </div>
      </motion.div>
    </div>
  );
};
