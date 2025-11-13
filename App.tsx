
import React, { useState, useRef, useCallback, useEffect } from 'react';
import type { GenerationMode, UploadedImage, Prompt, Output } from './types';
import { generateImage } from './services/geminiService';
import Header from './components/Header';
import ModeSelector from './components/ModeSelector';
import ImageUploader from './components/ImageUploader';
import PromptInput from './components/PromptInput';
import ActionButtons from './components/ActionButtons';
import Results from './components/Results';
import Footer from './components/Footer';

const API_CONCURRENCY_LIMIT = 2;

const useTheme = () => {
    const [theme, setTheme] = useState(() => localStorage.getItem('drexbanana-theme') || 'light');

    useEffect(() => {
        document.body.className = `${theme}-mode antialiased`;
        localStorage.setItem('drexbanana-theme', theme);
    }, [theme]);

    const toggleTheme = () => setTheme(prevTheme => prevTheme === 'light' ? 'dark' : 'light');

    return { theme, toggleTheme };
};

const App: React.FC = () => {
    const { theme, toggleTheme } = useTheme();
    const [currentMode, setCurrentMode] = useState<GenerationMode>('vector');
    const [uploadedImages, setUploadedImages] = useState<UploadedImage[]>([]);
    const [prompts, setPrompts] = useState<Prompt[]>([]);
    const [vectorPrompt, setVectorPrompt] = useState('');
    const [outputs, setOutputs] = useState<Output[]>([]);
    const [isGenerating, setIsGenerating] = useState(false);
    
    const nextId = useRef(0);
    const requestQueue = useRef<number[]>([]);
    const activeRequests = useRef(0);
    const generationAbortController = useRef<AbortController | null>(null);

    const fileToBase64 = (file: File): Promise<string> => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => resolve((reader.result as string).split(',')[1]);
            reader.onerror = error => reject(error);
        });
    };

    const handleImagesAdd = async (files: FileList) => {
        for (const file of Array.from(files)) {
            const id = nextId.current++;
            const base64Data = await fileToBase64(file);
            const previewUrl = URL.createObjectURL(file);
            setUploadedImages(prev => [...prev, { id, file, base64Data, previewUrl }]);
        }
    };
    
    const handleImageRemove = (id: number) => {
        setUploadedImages(prev => prev.filter(img => img.id !== id));
    };
    
    const handleClearAllImages = () => {
        uploadedImages.forEach(img => URL.revokeObjectURL(img.previewUrl));
        setUploadedImages([]);
        setOutputs([]);
    };

    const handleModeChange = (mode: GenerationMode) => {
        setCurrentMode(mode);
        setOutputs([]);
    };
    
    const handleAddPrompt = (title: string, text: string) => {
        setPrompts(prev => [...prev, { id: nextId.current++, title, text }]);
    };
    
    const handleRemovePrompt = (id: number) => {
        setPrompts(prev => prev.filter(p => p.id !== id));
    };

    const processQueue = useCallback(async () => {
        if (activeRequests.current >= API_CONCURRENCY_LIMIT || requestQueue.current.length === 0) {
            return;
        }

        activeRequests.current++;
        const outputId = requestQueue.current.shift()!;
        
        const output = outputs.find(o => o.id === outputId);
        if (!output || !generationAbortController.current) {
            activeRequests.current--;
            return;
        }

        const sourceImage = uploadedImages.find(i => i.id === output.sourceImageId);
        
        let promptText = "Make this image better";
        if (currentMode === 'vector') {
            if(vectorPrompt.trim()) promptText = vectorPrompt.trim();
        } else {
            const matrixPrompt = prompts.find(p => p.id === output.promptId);
            if(matrixPrompt) promptText = matrixPrompt.text;
        }

        if (!sourceImage) {
            setOutputs(prev => prev.map(o => o.id === outputId ? { ...o, status: 'error', error: 'Source image not found.' } : o));
            activeRequests.current--;
            processQueue();
            return;
        }

        try {
            setOutputs(prev => prev.map(o => o.id === outputId ? { ...o, status: 'generating' } : o));
            const imageUrl = await generateImage(sourceImage.base64Data, promptText, generationAbortController.current.signal);
            setOutputs(prev => prev.map(o => o.id === outputId ? { ...o, status: 'complete', imageUrl } : o));
        } catch (error: any) {
            if (error.name !== 'AbortError') {
                console.error(`Failed to generate image for output ${outputId}:`, error);
            }
            setOutputs(prev => prev.map(o => o.id === outputId ? { ...o, status: 'error', error: error.name === 'AbortError' ? 'Cancelled by user.' : error.message } : o));
        } finally {
            activeRequests.current--;
            if (requestQueue.current.length === 0 && activeRequests.current === 0) {
                setIsGenerating(false);
            } else {
                processQueue();
            }
        }
    }, [outputs, uploadedImages, currentMode, vectorPrompt, prompts]);

    useEffect(() => {
        if (isGenerating) {
            for (let i = 0; i < API_CONCURRENCY_LIMIT; i++) {
                processQueue();
            }
        }
    }, [isGenerating, processQueue]);

    const handleGenerate = () => {
        if (isGenerating || uploadedImages.length === 0) return;

        const isVectorReady = currentMode === 'vector' && vectorPrompt.trim() !== '';
        const isMatrixReady = currentMode === 'matrix' && prompts.length > 0;
        
        if (!isVectorReady && !isMatrixReady) {
            alert("Please add at least one image and one prompt.");
            return;
        }
        
        generationAbortController.current = new AbortController();
        setIsGenerating(true);
        
        const newOutputs: Output[] = [];
        const promptsToUse = currentMode === 'vector' ? [{ id: null, title: 'Vector', text: vectorPrompt }] : prompts;

        for (const image of uploadedImages) {
            for (const prompt of promptsToUse) {
                const output: Output = {
                    id: nextId.current++,
                    sourceImageId: image.id,
                    promptId: prompt.id,
                    imageUrl: null,
                    status: 'pending',
                    error: null,
                };
                newOutputs.push(output);
            }
        }
        setOutputs(newOutputs);
        requestQueue.current = newOutputs.map(o => o.id);
    };

    const handleCancel = () => {
        if (generationAbortController.current) {
            generationAbortController.current.abort();
        }
        requestQueue.current = [];
        activeRequests.current = 0;
        setIsGenerating(false);
    };

    const handleRegenerate = (outputId: number) => {
        const output = outputs.find(o => o.id === outputId);
        if (output) {
            setOutputs(prev => prev.map(o => o.id === outputId ? { ...o, status: 'pending', imageUrl: null, error: null } : o));
            requestQueue.current.push(outputId);
            if (!isGenerating) {
                generationAbortController.current = new AbortController();
                setIsGenerating(true);
            } else {
                 processQueue();
            }
        }
    };
    
    const handleDownloadAll = () => {
        outputs.forEach((output, index) => {
            if (output.status === 'complete' && output.imageUrl) {
                setTimeout(() => {
                    const a = document.createElement('a');
                    a.href = output.imageUrl!;
                    a.download = `drexbanana_${output.id}.png`;
                    a.click();
                }, index * 300);
            }
        });
    };

    return (
        <div className="max-w-md mx-auto p-4 space-y-6">
            <Header theme={theme} onThemeToggle={toggleTheme} />
            <ModeSelector currentMode={currentMode} onModeChange={handleModeChange} />
            <ImageUploader 
                images={uploadedImages} 
                onImagesAdd={handleImagesAdd} 
                onImageRemove={handleImageRemove}
                onClearAll={handleClearAllImages}
            />
            <PromptInput 
                mode={currentMode}
                vectorPrompt={vectorPrompt}
                onVectorPromptChange={setVectorPrompt}
                matrixPrompts={prompts}
                onMatrixPromptAdd={handleAddPrompt}
                onMatrixPromptRemove={handleRemovePrompt}
            />
            <ActionButtons 
                isGenerating={isGenerating} 
                outputs={outputs}
                onGenerate={handleGenerate} 
                onCancel={handleCancel}
            />
            <Results
                outputs={outputs}
                prompts={prompts}
                isGenerating={isGenerating}
                onRegenerate={handleRegenerate}
                onDownloadAll={handleDownloadAll}
            />
            <Footer />
        </div>
    );
};

export default App;
