// FILE: src/components/portal/StrategicPortfolio.tsx
import React from 'react';
import { Image, ExternalLink, Sparkles, Layout } from 'lucide-react';
import { motion } from 'framer-motion';

interface PortfolioItem {
  id: string;
  title: string;
  category: string;
  imageUrl: string;
}

const PREVIOUS_MASTERPIECES: PortfolioItem[] = [
  { id: '1', title: 'Coimbatore Dental Elite', category: 'Premium Web', imageUrl: 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&q=80&w=400' },
  { id: '2', title: 'Chennai Smile Studio', category: 'Growth Strategy', imageUrl: 'https://images.unsplash.com/photo-1606811841689-23dfddce3e95?auto=format&fit=crop&q=80&w=400' },
  { id: '3', title: 'Trichy Ortho Hub', category: 'Video Branding', imageUrl: 'https://images.unsplash.com/photo-1598256989800-fe5f95da9787?auto=format&fit=crop&q=80&w=400' },
];

export const StrategicPortfolio: React.FC<{ accentColor: string }> = ({ accentColor }) => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="p-2 rounded-xl bg-white/5 border border-white/10" style={{ color: accentColor }}>
            <Sparkles size={20} />
          </div>
          <div>
            <h3 className="text-sm font-black uppercase tracking-widest text-white">Previous Masterpieces</h3>
            <p className="text-[10px] font-bold text-white/40 uppercase tracking-tighter">Inspiration for your current journey</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {PREVIOUS_MASTERPIECES.map((item) => (
          <motion.div
            key={item.id}
            whileHover={{ y: -5 }}
            className="group relative h-48 overflow-hidden rounded-2xl border border-white/5 bg-white/[0.02] transition-all hover:bg-white/[0.04]"
          >
            <img 
              src={item.imageUrl} 
              alt={item.title} 
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-40 group-hover:opacity-60" 
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent p-4 flex flex-col justify-end">
               <p className="text-[10px] font-black text-white/40 uppercase tracking-widest">{typeof item.category === 'string' ? item.category : String(item.category || '')}</p>
               <h4 className="text-xs font-bold text-white mt-1">{typeof item.title === 'string' ? item.title : String(item.title || '')}</h4>
            </div>
            <div className="absolute top-3 right-3 p-1.5 rounded-lg bg-black/40 backdrop-blur-md opacity-0 group-hover:opacity-100 transition-opacity">
               <ExternalLink size={12} className="text-white" />
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default StrategicPortfolio;

