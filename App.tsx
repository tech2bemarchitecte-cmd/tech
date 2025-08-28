
import React, { useState, useCallback } from 'react';
import { Header } from './components/Header';
import { InputArea } from './components/InputArea';
import { ResultDisplay } from './components/ResultDisplay';
import { generateFromImageAndPrompt, generateFromPrompt } from './services/geminiService';
import { fileToBase64 } from './utils/imageUtils';

export type InputMode = 'prompt' | 'image';

const App: React.FC = () => {
  const [inputMode, setInputMode] = useState<InputMode>('prompt');
  const [prompt, setPrompt] = useState<string>('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  
  const [generatedImages, setGeneratedImages] = useState<string[] | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    setGeneratedImages(null);

    try {
      let resultImages: string[] | null = null;
      if (inputMode === 'image' && imageFile) {
        const { base64, mimeType } = await fileToBase64(imageFile);
        const fullPrompt = `Transforme ce croquis/cette photo en un rendu architectural photoréaliste de haute qualité. ${prompt}`;
        resultImages = await generateFromImageAndPrompt(base64, mimeType, fullPrompt);
      } else if (inputMode === 'prompt' && prompt) {
        const fullPrompt = `Un rendu architectural photoréaliste de ${prompt}, haute résolution, qualité professionnelle, 8k.`;
        resultImages = await generateFromPrompt(fullPrompt);
      } else {
        setError("Veuillez fournir une entrée (prompt ou image).");
        setIsLoading(false);
        return;
      }

      if (resultImages && resultImages.length > 0) {
        setGeneratedImages(resultImages);
      } else {
        setError("La génération a échoué. L'IA n'a pas pu créer d'images.");
      }
    } catch (e) {
      console.error(e);
      setError(`Une erreur est survenue: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setIsLoading(false);
    }
  }, [inputMode, imageFile, prompt]);

  return (
    <div className="min-h-screen bg-slate-900 font-sans flex flex-col">
      <Header />
      <main className="flex-grow container mx-auto p-4 md:p-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
        <InputArea
          inputMode={inputMode}
          setInputMode={setInputMode}
          prompt={prompt}
          setPrompt={setPrompt}
          setImageFile={setImageFile}
          onGenerate={handleGenerate}
          isLoading={isLoading}
        />
        <ResultDisplay
          generatedImages={generatedImages}
          isLoading={isLoading}
          error={error}
          setGeneratedImages={setGeneratedImages}
        />
      </main>
    </div>
  );
};

export default App;
