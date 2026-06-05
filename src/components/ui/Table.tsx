// FILE: src/components/ui/Table.tsx
import React from 'react';

interface TableProps {
  headers: string[];
  children: React.ReactNode;
  className?: string;
}

export const Table: React.FC<TableProps> = ({ headers, children, className = '' }) => {
  return (
    <div className={`overflow-x-auto rounded-xl border border-border-subtle bg-bg-card ${className}`}>
      <table className="w-full text-left text-sm">
        <thead className="bg-bg-surface text-xs font-medium uppercase tracking-wider text-text-muted">
          <tr>
            {headers.map((header, i) => (
              <th key={i} className="px-4 py-3 font-semibold">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border-subtle">
          {children}
        </tbody>
      </table>
    </div>
  );
};
