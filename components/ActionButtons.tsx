
import React from 'react';
import type { Output } from '../types';
import Button from './ui/Button';
import Card from './ui/Card';

interface ActionButtonsProps {
  isGenerating: boolean;
  outputs: Output[];
  onGenerate: () => void;
  onCancel: () => void;
}

const SpinnerIcon: React.FC = () => (
    <svg className="spinner w-6 h-6" fill="none" viewBox="0 0 24 24">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
);

const ActionButtons: React.FC<ActionButtonsProps> = ({ isGenerating, outputs, onGenerate, onCancel }) => {
  if (isGenerating) {
    const completed = outputs.filter(o => o.status === 'complete' || o.status === 'error').length;
    const total = outputs.length;
    return (
      <Card className="text-center">
        <div className="flex items-center justify-center gap-2 mb-3">
            <SpinnerIcon />
            <span>Generating... ({completed}/{total})</span>
        </div>
        <Button variant="error" onClick={onCancel} className="w-full text-center py-2">
          Cancel
        </Button>
      </Card>
    );
  }

  return (
    <Button variant="accent3" onClick={onGenerate} className="w-full text-center py-4 text-xl">
      Generate
    </Button>
  );
};

export default ActionButtons;
