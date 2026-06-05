// FILE: src/hooks/useSaturation.ts
import { useMemo } from 'react';
import { useLeadsStore } from '../store/leadsStore';
import { useSettingsStore } from '../store/settingsStore';
import { SATURATION_ALERT_THRESHOLD } from '../constants/constants';

export const useSaturation = () => {
  const { leads } = useLeadsStore();
  const { cities } = useSettingsStore();

  const saturationData = useMemo(() => {
    return cities.map(city => {
      const reached = leads.filter(l => l.city === city.name).length;
      const closed = leads.filter(l => l.city === city.name && l.status === 'Deal Closed').length;
      const satPercent = city.marketSize > 0 ? (reached / city.marketSize) * 100 : 0;
      
      let grade = 'A';
      if (satPercent > 70) grade = 'D';
      else if (satPercent > 50) grade = 'C';
      else if (satPercent > 25) grade = 'B';

      let strategy = 'Aggressive Outreach';
      if (grade === 'D') strategy = 'Maintenance / Referrals Only';
      else if (grade === 'C') strategy = 'Selective Targeting';
      else if (grade === 'B') strategy = 'Steady Outreach';

      return {
        ...city,
        reached,
        closed,
        satPercent,
        grade,
        strategy,
        remaining: Math.max(0, city.marketSize - reached),
        isAlert: satPercent >= (SATURATION_ALERT_THRESHOLD * 100),
      };
    });
  }, [leads, cities]);

  return { saturationData };
};
