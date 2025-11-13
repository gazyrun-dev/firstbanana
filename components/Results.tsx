
import React from 'react';
import type { Output, Prompt } from '../types';
import Card from './ui/Card';
import Button from './ui/Button';

interface ResultsProps {
    outputs: Output[];
    prompts: Prompt[];
    isGenerating: boolean;
    onRegenerate: (id: number) => void;
    onDownloadAll: () => void;
}

const SpinnerIcon: React.FC = () => (
    <svg className="spinner w-5 h-5" fill="none" viewBox="0 0 24 24">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
);

const OutputCard: React.FC<{ output: Output, promptTitle: string, onRegenerate: (id: number) => void }> = ({ output, promptTitle, onRegenerate }) => {
    let content: React.ReactNode;
    switch (output.status) {
        case 'pending': content = <p className="text-sm opacity-50">Waiting in queue...</p>; break;
        case 'generating': content = <div className="flex items-center gap-2"><SpinnerIcon /><span className="pulse">Processing...</span></div>; break;
        case 'complete': content = <img src={output.imageUrl!} alt="Generated result" className="w-full h-full object-cover rounded-lg" />; break;
        case 'error': content = <div className="p-2 text-center text-sm text-[var(--error-color)]"><p><strong>Error</strong></p><p className="text-xs truncate">{output.error}</p></div>; break;
    }

    const handleDownload = () => {
        if (output.imageUrl) {
            const a = document.createElement('a');
            a.href = output.imageUrl;
            a.download = `drexbanana_${output.id}.png`;
            a.click();
        }
    };
    
    return (
        <Card className="space-y-3 fade-in">
            <p className="font-bold text-center">{promptTitle}</p>
            <div className="aspect-square rounded-lg flex items-center justify-center bg-gray-200/50 dark:bg-gray-800/50 border-2 border-dashed border-[var(--border-color)]">
                {content}
            </div>
            <div className="grid grid-cols-2 gap-2 text-sm">
                {output.status === 'complete' && (
                    <>
                        <Button onClick={handleDownload} className="py-2">Download</Button>
                        <Button onClick={() => onRegenerate(output.id)} className="py-2">Regenerate</Button>
                    </>
                )}
                {output.status === 'error' && (
                    <div className="col-span-2">
                        <Button onClick={() => onRegenerate(output.id)} className="py-2 w-full">Try Again</Button>
                    </div>
                )}
            </div>
        </Card>
    );
};


const Results: React.FC<ResultsProps> = ({ outputs, prompts, isGenerating, onRegenerate, onDownloadAll }) => {
    if (outputs.length === 0) return null;

    const hasCompletedOutputs = outputs.some(o => o.status === 'complete');

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center pt-4">
                <h2 className="text-xl font-bold">3. Results</h2>
                {!isGenerating && hasCompletedOutputs && (
                    <Button variant="accent1" onClick={onDownloadAll} className="px-4 py-2 text-sm">Download All</Button>
                )}
            </div>
            {outputs.map(output => {
                const prompt = prompts.find(p => p.id === output.promptId);
                const promptTitle = prompt ? prompt.title : "Result";
                return <OutputCard key={output.id} output={output} promptTitle={promptTitle} onRegenerate={onRegenerate} />;
            })}
        </div>
    );
};

export default Results;
