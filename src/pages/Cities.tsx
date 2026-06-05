// FILE: src/pages/Cities.tsx
import React from 'react';
import { PageWrapper } from '../components/layout/PageWrapper';
import { useSaturation } from '../hooks/useSaturation';
import { Card } from '../components/ui/Card';
import { SaturationMap } from '../components/charts/SaturationMap';
import { Table } from '../components/ui/Table';
import { Badge } from '../components/ui/Badge';
import { MapPin, Target, Zap } from 'lucide-react';

export const Cities: React.FC = () => {
  const { saturationData } = useSaturation();

  const topOpportunity = [...saturationData].sort((a, b) => a.satPercent - b.satPercent)[0];

  return (
    <PageWrapper title="Market Saturation">
      <div className="space-y-8 pb-12">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <Card className="lg:col-span-2 space-y-4">
            <h3 className="font-bold text-text-primary flex items-center">
              <MapPin size={18} className="mr-2 text-accent" />
              Market Saturation Map
            </h3>
            <SaturationMap data={saturationData} />
          </Card>
          <Card className="space-y-4">
            <h3 className="font-bold text-text-primary flex items-center">
              <Target size={18} className="mr-2 text-danger" />
              Top Opportunity
            </h3>
            <div className="flex flex-col items-center justify-center h-[240px] space-y-4 text-center">
              <div className="rounded-full bg-success/10 p-6 text-success">
                <Zap size={48} />
              </div>
              {topOpportunity ? (
                <div className="space-y-1">
                  <h4 className="text-xl font-bold text-text-primary">{topOpportunity.name}</h4>
                  <p className="text-sm text-text-muted">
                    Only {topOpportunity.satPercent.toFixed(1)}% saturated. 
                    {topOpportunity.satPercent < 20 ? " High potential for new clinic outreaches this week." : " Good opportunity for selective targeting."}
                  </p>
                </div>
              ) : (
                <p className="text-sm text-text-muted">No city data available.</p>
              )}
            </div>
          </Card>
        </div>

        <div className="space-y-4">
          <h3 className="font-bold text-text-primary">City Breakdown</h3>
          <Table headers={['City', 'Reached', 'Market Size', 'Sat %', 'Closed', 'Grade', 'Strategy']}>
            {saturationData.map((city) => (
              <tr key={city.name} className="hover:bg-bg-hover transition-colors">
                <td className="px-4 py-3 font-bold text-text-primary">{city.name}</td>
                <td className="px-4 py-3 text-text-muted">{city.reached}</td>
                <td className="px-4 py-3 text-text-muted">{city.marketSize}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center space-x-2">
                    <div className="h-1.5 w-16 overflow-hidden rounded-full bg-bg-surface">
                      <div 
                        className={`h-full ${city.satPercent > 70 ? 'bg-danger' : city.satPercent > 40 ? 'bg-warning' : 'bg-success'}`}
                        style={{ width: `${city.satPercent}%` }}
                      />
                    </div>
                    <span className="text-xs font-bold text-text-primary">{city.satPercent.toFixed(1)}%</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-text-muted">{city.closed}</td>
                <td className="px-4 py-3">
                  <Badge variant={city.grade === 'A' ? 'success' : city.grade === 'D' ? 'danger' : 'warning'}>
                    Grade {city.grade}
                  </Badge>
                </td>
                <td className="px-4 py-3 text-xs font-medium text-accent">{city.strategy}</td>
              </tr>
            ))}
          </Table>
        </div>
      </div>
    </PageWrapper>
  );
};
