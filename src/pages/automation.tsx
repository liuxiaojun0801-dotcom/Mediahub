import React from 'react';
import { AutomationPage as AutomationContent } from '../components/AutomationConfig';

export const AutomationPage: React.FC = () => {
  return (
    <div className="h-full overflow-y-auto space-y-6">
      <h1 className="text-2xl font-semibold text-base-content">自动化</h1>
      <AutomationContent />
    </div>
  );
};
