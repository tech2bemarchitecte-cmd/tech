
import React, { useState, useCallback, ChangeEvent, DragEvent } from 'react';
import type { InputMode } from '../App';
import { TextIcon } from './icons/TextIcon';
import { ImageIcon } from './icons/ImageIcon';

interface InputAreaProps {
  inputMode: InputMode;
  setInputMode: (mode: InputMode) => void;
  prompt: string;
  setPrompt: (prompt: string) => void;
  setImageFile: (file: File | null) => void;
  onGenerate: () => void;
  isLoading: boolean;
}

const TabButton: React.FC<{ active: boolean; onClick: () => void; children: React.ReactNode }> = ({ active, onClick, children }) => {
  return (
    <button
      onClick={onClick}
      className={`flex-1 px-4 py-3 text-sm font-semibold rounded-lg transition-colors duration-200 flex items-center justify-center gap-2 ${
        active
          ? 'bg-sky-500 text-white shadow-md'
          : 'bg-slate-700/50 text-slate-300 hover:bg-slate-700'
      }`}
    >
      {children}
    </button>
  );
};

const ImageUploader: React.FC<{ setImageFile: (file: File | null) => void }> = ({ setImageFile }) => {
  const [preview, setPreview] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = useCallback((files: FileList | null) => {
    if (files && files.length > 0) {
      const file = files[0];
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  }, [setImageFile]);

  const onFileChange = (e: ChangeEvent<HTMLInputElement>) => handleFileChange(e.target.files);

  const handleDrop = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    handleFileChange(e.dataTransfer.files);
  }, [handleFileChange]);

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => { e.preventDefault(); e.stopPropagation(); };
  const handleDragEnter = (e: DragEvent<HTMLDivElement>) => { e.preventDefault(); e.stopPropagation(); setIsDragging(true); };
  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => { e.preventDefault(); e.stopPropagation(); setIsDragging(false); };

  return (
    <div 
      className={`relative border-2 border-dashed rounded-xl p-4 transition-colors duration-300 h-full flex flex-col items-center justify-center ${isDragging ? 'border-sky-400 bg-slate-800/50' : 'border-slate-600 hover:border-slate-500'}`}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
    >
      <input
        type="file"
        id="image-upload"
        className="absolute w-full h-full opacity-0 cursor-pointer"
        onChange={onFileChange}
        accept="image/png, image/jpeg, image/webp"
      />
      {preview ? (
        <img src={preview} alt="Aperçu" className="max-h-full max-w-full object-contain rounded-lg" />
      ) : (
        <div className="text-center text-slate-400 pointer-events-none">
          <ImageIcon className="w-12 h-12 mx-auto mb-2" />
          <p className="font-semibold">Glissez-déposez une image ici</p>
          <p className="text-sm">ou <span className="text-sky-400 font-semibold">cliquez pour parcourir</span></p>
          <p className="text-xs mt-2">PNG, JPG, WEBP</p>
        </div>
      )}
    </div>
  );
};


export const InputArea: React.FC<InputAreaProps> = ({ inputMode, setInputMode, prompt, setPrompt, setImageFile, onGenerate, isLoading }) => {
  return (
    <div className="bg-slate-800/50 border border-slate-700/50 rounded-2xl p-6 flex flex-col gap-4 shadow-2xl">
      <div className="flex bg-slate-800 p-1 rounded-xl gap-1">
        <TabButton active={inputMode === 'prompt'} onClick={() => setInputMode('prompt')}>
          <TextIcon className="w-5 h-5" /> Prompt Texte
        </TabButton>
        <TabButton active={inputMode === 'image'} onClick={() => setInputMode('image')}>
          <ImageIcon className="w-5 h-5" /> Image Source
        </TabButton>
      </div>

      <div className="flex-grow flex flex-col min-h-[300px]">
        {inputMode === 'prompt' ? (
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Ex: Villa moderne minimaliste avec piscine, au crépuscule, style photoréaliste..."
            className="w-full h-full flex-grow bg-slate-900/70 border border-slate-700 rounded-lg p-4 focus:ring-2 focus:ring-sky-500 focus:outline-none transition resize-none text-slate-200"
          />
        ) : (
          <ImageUploader setImageFile={setImageFile} />
        )}
      </div>

      {inputMode === 'image' && (
        <div>
          <label htmlFor="prompt-for-image" className="text-sm font-medium text-slate-300 mb-2 block">
            Instructions supplémentaires (optionnel)
          </label>
          <input
            id="prompt-for-image"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Ex: Changer le bardage en bois, ajouter de la végétation..."
            className="w-full bg-slate-900/70 border border-slate-700 rounded-lg p-3 focus:ring-2 focus:ring-sky-500 focus:outline-none transition text-slate-200"
          />
        </div>
      )}

      <button
        onClick={onGenerate}
        disabled={isLoading}
        className="w-full bg-gradient-to-r from-sky-500 to-cyan-400 text-white font-bold py-3 px-4 rounded-lg hover:from-sky-600 hover:to-cyan-500 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg hover:shadow-cyan-500/50"
      >
        {isLoading ? (
          <>
            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Génération en cours...
          </>
        ) : (
          'Générer le Rendu'
        )}
      </button>
    </div>
  );
};
