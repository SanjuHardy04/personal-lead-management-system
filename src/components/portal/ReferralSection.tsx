// FILE: src/components/portal/ReferralSection.tsx
import React from 'react';
import { Share2, Gift, Send, Users, Sparkles, Copy } from 'lucide-react';
import { Button } from '../ui/Button';
import toast from 'react-hot-toast';

interface ReferralSectionProps {
  clinicName: string;
  referralCode: string;
  accentColor: string;
}

export const ReferralSection: React.FC<ReferralSectionProps> = ({ clinicName, referralCode, accentColor }) => {
  const portalUrl = `${window.location.origin}/portal/${referralCode}`;
  
  const copyReferralLink = () => {
    navigator.clipboard.writeText(portalUrl).then(() => toast.success('Referral link copied!')).catch(() => toast.error('Failed to copy'));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="p-2 rounded-xl bg-white/5 border border-white/10" style={{ color: accentColor }}>
            <Users size={20} />
          </div>
          <div>
            <h3 className="text-sm font-black uppercase tracking-widest text-white">Viral Referral Engine</h3>
            <p className="text-[10px] font-bold text-white/40 uppercase tracking-tighter">Grow your network • Earn exclusive rewards</p>
          </div>
        </div>
      </div>

      <div className="relative overflow-hidden rounded-3xl border border-white/5 bg-gradient-to-br from-white/[0.03] to-white/[0.01] p-6">
        {/* Background glow */}
        <div 
          className="absolute -right-20 -top-20 h-40 w-40 rounded-full opacity-20 blur-3xl"
          style={{ backgroundColor: accentColor }}
        />

        <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div className="space-y-4">
            <h4 className="text-lg font-black text-white leading-tight uppercase tracking-tighter">
              Refer a Doctor Friend & <span style={{ color: accentColor }}>Get 1 Month Free</span> Maintenance
            </h4>
            <p className="text-[11px] font-medium text-white/40 leading-relaxed max-w-sm">
              Happy with your results? Share the masterpiece experience with your peers in {typeof clinicName === 'string' ? clinicName.split(' ')[0] : ''}. 
              When they sign up using your link, you both receive exclusive portal upgrades.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <Button 
                onClick={copyReferralLink}
                className="h-11 px-6 text-xs font-black uppercase tracking-widest bg-white/5 border-white/10 hover:bg-white/10"
              >
                <Copy size={16} className="mr-2" /> {typeof referralCode === 'string' && referralCode ? `Code: ${referralCode}` : 'Copy Link'}
              </Button>
              <Button 
                style={{ backgroundColor: accentColor }}
                className="h-11 px-6 text-xs font-black uppercase tracking-widest text-white hover:brightness-110 active:scale-95 transition-all"
              >
                <Share2 size={16} className="mr-2" /> Share on WhatsApp
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-2xl bg-white/5 border border-white/5 p-4 text-center group cursor-pointer hover:bg-white/10 transition-colors">
              <Gift size={24} className="mx-auto mb-2 opacity-40 group-hover:scale-110 transition-transform" />
              <p className="text-[9px] font-black text-white/40 uppercase tracking-widest">Your Reward</p>
              <p className="text-sm font-bold text-white mt-1">1 Month Free</p>
            </div>
            <div className="rounded-2xl bg-white/5 border border-white/5 p-4 text-center group cursor-pointer hover:bg-white/10 transition-colors">
              <Sparkles size={24} className="mx-auto mb-2 opacity-40 group-hover:scale-110 transition-transform" />
              <p className="text-[9px] font-black text-white/40 uppercase tracking-widest">Client Benefit</p>
              <p className="text-sm font-bold text-white mt-1">+5% Discount</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReferralSection;

