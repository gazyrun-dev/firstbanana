import React from 'react';
// FIX: Import GenerationMode as a value to use enum members, not just as a type.
import { GenerationMode } from '../types';
import Card from './ui/Card';

interface ModeSelectorProps {
  currentMode: GenerationMode;
  onModeChange: (mode: GenerationMode) => void;
}

const ModeSelector: React.FC<ModeSelectorProps> = ({ currentMode, onModeChange }) => {
  const getButtonClasses = (mode: GenerationMode) => {
    const isActive = currentMode === mode;
    return `py-3 px-4 rounded-full text-center font-bold transition-colors ${
      isActive ? 'text-[var(--bg-color)]' : 'text-[var(--text-color)] opacity-60'
    }`;
  };

  const getButtonStyle = (mode: GenerationMode) => {
      return {
          backgroundColor: currentMode === mode ? 'var(--border-color)' : 'transparent'
      }
  }

  return (
    <Card>
      <div className="flex flex-col gap-2">
        <button
          // FIX: Use GenerationMode enum instead of string literal 'vector'.
          onClick={() => onModeChange(GenerationMode.Vector)}
          // FIX: Use GenerationMode enum instead of string literal 'vector'.
          className={getButtonClasses(GenerationMode.Vector)}
          style={getButtonStyle(GenerationMode.Vector)}
        >
          Single Prompt
        </button>
        <button
          // FIX: Use GenerationMode enum instead of string literal 'matrix'.
          onClick={() => onModeChange(GenerationMode.Matrix)}
          // FIX: Use GenerationMode enum instead of string literal 'matrix'.
          className={getButtonClasses(GenerationMode.Matrix)}
          style={getButtonStyle(GenerationMode.Matrix)}
        >
          Multi Prompt
        </button>
      </div>
      <p className="text-center text-sm mt-3 px-2">
        {/* FIX: Use GenerationMode enum for comparison instead of string literal 'vector'. */}
        {currentMode === GenerationMode.Vector
          ? 'Apply one prompt to all uploaded images.'
          : 'Apply multiple prompts to all uploaded images.'}
      </p>
    </Card>
  );
};

export default ModeSelector;
