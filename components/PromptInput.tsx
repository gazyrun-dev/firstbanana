
import React, { useState } from 'react';
import type { GenerationMode, Prompt } from '../types';
import Card from './ui/Card';
import Button from './ui/Button';

const NeoInput: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = (props) => (
    <input 
        {...props} 
        className="neo-input w-full p-2 border-2 border-[var(--border-color)] rounded-xl bg-[var(--bg-color)] transition-all duration-200 ease-in-out focus:outline-none focus:shadow-[0_0_0_3px_var(--accent1-color)]" 
    />
);

const NeoTextarea: React.FC<React.TextareaHTMLAttributes<HTMLTextAreaElement>> = (props) => (
    <textarea 
        {...props} 
        className="neo-input w-full p-2 h-24 resize-none border-2 border-[var(--border-color)] rounded-xl bg-[var(--bg-color)] transition-all duration-200 ease-in-out focus:outline-none focus:shadow-[0_0_0_3px_var(--accent1-color)]" 
    />
);

interface PromptInputProps {
  mode: GenerationMode;
  vectorPrompt: string;
  onVectorPromptChange: (value: string) => void;
  matrixPrompts: Prompt[];
  onMatrixPromptAdd: (title: string, text: string) => void;
  onMatrixPromptRemove: (id: number) => void;
}

const PromptInput: React.FC<PromptInputProps> = ({
  mode,
  vectorPrompt,
  onVectorPromptChange,
  matrixPrompts,
  onMatrixPromptAdd,
  onMatrixPromptRemove,
}) => {
  const [matrixTitle, setMatrixTitle] = useState('');
  const [matrixText, setMatrixText] = useState('');

  const handleAddPrompt = () => {
    if (matrixTitle.trim() && matrixText.trim()) {
      onMatrixPromptAdd(matrixTitle, matrixText);
      setMatrixTitle('');
      setMatrixText('');
    }
  };

  return (
    <Card>
      {mode === 'vector' ? (
        <div>
          <h2 className="text-lg font-bold mb-2">2. Define Prompt</h2>
          <NeoTextarea
            value={vectorPrompt}
            onChange={(e) => onVectorPromptChange(e.target.value)}
            placeholder="e.g., Make it look like a watercolor painting..."
          />
        </div>
      ) : (
        <div>
          <h2 className="text-lg font-bold mb-2">2. Define Prompts</h2>
          <div className="space-y-2 mb-4">
            {matrixPrompts.map((p) => (
              <div key={p.id} className="flex items-center justify-between p-2 neo-input border-2 border-[var(--border-color)] rounded-xl fade-in">
                <div>
                  <p className="font-bold">{p.title}</p>
                  <p className="text-sm opacity-70 truncate max-w-[200px]">{p.text}</p>
                </div>
                <button
                  onClick={() => onMatrixPromptRemove(p.id)}
                  className="text-lg font-bold hover:text-[var(--error-color)] transition-colors px-2"
                >
                  X
                </button>
              </div>
            ))}
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <NeoInput
              value={matrixTitle}
              onChange={(e) => setMatrixTitle(e.target.value)}
              className="sm:w-1/3"
              placeholder="Title"
            />
            <NeoInput
              value={matrixText}
              onChange={(e) => setMatrixText(e.target.value)}
               className="sm:w-2/3"
              placeholder="Prompt text..."
            />
          </div>
          <Button variant="accent1" onClick={handleAddPrompt} className="w-full text-center py-2 mt-3">
            Add Prompt
          </Button>
        </div>
      )}
    </Card>
  );
};

export default PromptInput;
