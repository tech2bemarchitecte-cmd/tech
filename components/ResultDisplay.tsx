
import React, { useState, useEffect } from 'react';
import { editImage } from '../services/geminiService';
import { PencilIcon } from './icons/PencilIcon';
import { DownloadIcon } from './icons/DownloadIcon';
import { CloseIcon } from './icons/CloseIcon';


interface ResultDisplayProps {
  generatedImages: string[] | null;
  isLoading: boolean;
  error: string | null;
  setGeneratedImages: React.Dispatch<React.SetStateAction<string[] | null>>;
}

const loadingMessages = [
  "Analyse de la structure...",
  "Application des textures et matériaux...",
  "Calcul de l'éclairage et des ombres...",
  "Ajustement des détails photoréalistes...",
  "Finalisation du rendu haute définition...",
];

const LoadingState: React.FC = () => {
  const [message, setMessage] = useState(loadingMessages[0]);

  useEffect(() => {
    const interval = setInterval(() => {
      setMessage(prevMessage => {
        const currentIndex = loadingMessages.indexOf(prevMessage);
        const nextIndex = (currentIndex + 1) % loadingMessages.length;
        return loadingMessages[nextIndex];
      });
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center h-full gap-4 text-center">
      <div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin border-sky-400"></div>
      <p className="text-lg font-semibold text-slate-200">Génération en cours</p>
      <p className="text-slate-400 transition-opacity duration-500">{message}</p>
    </div>
  );
};

const Placeholder: React.FC = () => (
  <div className="flex flex-col items-center justify-center h-full text-center text-slate-500">
    <svg xmlns="http://www.w3.org/2000/svg" className="h-24 w-24 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
    </svg>
    <h3 className="text-xl font-bold text-slate-400">Votre Rendu Architectural</h3>
    <p>Les propositions de l'IA apparaîtront ici.</p>
  </div>
);

const quickStyles = [
  "Rendu de jour, lumière du soleil éclatante",
  "Rendu de nuit, éclairage architectural chaleureux",
  "Ajouter plus de végétation et d'aménagement paysager",
  "Changer les matériaux pour un style plus moderne (béton, verre)",
  "Donner un aspect plus ancien, style rustique (pierre, bois)",
  "Saison : automne, avec des feuilles colorées",
];

export const ResultDisplay: React.FC<ResultDisplayProps> = ({ generatedImages, isLoading, error, setGeneratedImages }) => {
  const [editingImage, setEditingImage] = useState<{ index: number; src: string } | null>(null);
  const [isSubmittingEdit, setIsSubmittingEdit] = useState(false);
  const [editPrompt, setEditPrompt] = useState('');
  const [editError, setEditError] = useState<string | null>(null);

  const handleOpenModal = (index: number, src: string) => {
    setEditingImage({ index, src });
    setEditPrompt('');
    setEditError(null);
  };

  const handleCloseModal = () => {
    if (isSubmittingEdit) return;
    setEditingImage(null);
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        handleCloseModal();
      }
    };
    if (editingImage) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [editingImage, isSubmittingEdit]);


  const handleApplyEdit = async () => {
    if (!editingImage || !editPrompt) return;

    setIsSubmittingEdit(true);
    setEditError(null);

    try {
      const dataUrl = editingImage.src;
      const base64 = dataUrl.split(',')[1];
      const mimeType = dataUrl.split(',')[0].split(':')[1].split(';')[0];
      
      const newImageSrc = await editImage(base64, mimeType, editPrompt);
      
      if (newImageSrc) {
        setGeneratedImages(prevImages => {
          if (!prevImages) return null;
          const newImages = [...prevImages];
          newImages[editingImage.index] = newImageSrc;
          return newImages;
        });
        handleCloseModal();
      } else {
        setEditError("L'IA n'a pas pu modifier l'image. Veuillez réessayer.");
      }
    } catch (e) {
      console.error(e);
      setEditError(`Une erreur est survenue: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setIsSubmittingEdit(false);
    }
  };

  return (
    <>
      <div className="bg-slate-800/50 border border-slate-700/50 rounded-2xl p-4 flex items-center justify-center min-h-[400px] lg:min-h-full shadow-inner">
        {isLoading && <LoadingState />}
        {!isLoading && error && (
          <div className="text-center text-red-400">
            <h3 className="text-lg font-semibold">Erreur</h3>
            <p>{error}</p>
          </div>
        )}
        {!isLoading && !error && generatedImages && generatedImages.length > 0 && (
          <div className="w-full h-full flex flex-col gap-4">
              <p className="text-center text-slate-400 text-sm">Voici 4 propositions. Survolez une image pour la modifier ou la télécharger.</p>
              <div className="grid grid-cols-2 grid-rows-2 gap-2 flex-grow">
                  {generatedImages.map((imageSrc, index) => (
                      <div 
                          key={index} 
                          className="group relative block overflow-hidden rounded-lg w-full h-full"
                      >
                          <img 
                              src={imageSrc} 
                              alt={`Rendu architectural généré ${index + 1}`} 
                              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" 
                          />
                          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/60 transition-colors duration-300 flex items-center justify-center gap-4">
                              <button onClick={() => handleOpenModal(index, imageSrc)} className="p-3 bg-slate-100/20 rounded-full text-white backdrop-blur-sm hover:bg-slate-100/30 transition-all opacity-0 group-hover:opacity-100 translate-y-4 group-hover:translate-y-0 duration-300" title="Modifier">
                                <PencilIcon className="h-6 w-6" />
                              </button>
                              <a href={imageSrc} download={`rendu-architectural-ia-${index + 1}.jpg`} className="p-3 bg-slate-100/20 rounded-full text-white backdrop-blur-sm hover:bg-slate-100/30 transition-all opacity-0 group-hover:opacity-100 translate-y-4 group-hover:translate-y-0 duration-300 delay-100" title="Télécharger">
                                <DownloadIcon className="h-6 w-6" />
                              </a>
                          </div>
                      </div>
                  ))}
              </div>
          </div>
        )}
        {!isLoading && !error && (!generatedImages || generatedImages.length === 0) && <Placeholder />}
      </div>

      {editingImage && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4" aria-modal="true" role="dialog">
          <div className="relative bg-slate-800 border border-slate-700 rounded-2xl shadow-xl w-full max-w-5xl flex flex-col max-h-[95vh]">
            <div className="flex justify-between items-center p-4 border-b border-slate-700 flex-shrink-0">
              <h2 className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-sky-400 to-cyan-300">Personnaliser le Rendu</h2>
              <button onClick={handleCloseModal} className="text-slate-400 hover:text-white transition-colors" aria-label="Fermer">
                <CloseIcon className="w-6 h-6" />
              </button>
            </div>

            <div className="flex-grow p-4 md:p-6 grid grid-cols-1 md:grid-cols-2 gap-6 overflow-y-auto">
              <div className="flex items-center justify-center bg-slate-900/50 rounded-lg overflow-hidden">
                <img src={editingImage.src} alt="Aperçu du rendu à modifier" className="max-h-full max-w-full object-contain" />
              </div>

              <div className="flex flex-col gap-4">
                <div>
                  <h3 className="text-lg font-semibold text-slate-200 mb-2">Styles Rapides</h3>
                  <div className="flex flex-wrap gap-2">
                    {quickStyles.map(style => (
                      <button key={style} onClick={() => setEditPrompt(style)} className="px-3 py-1.5 bg-slate-700 text-slate-200 rounded-md text-sm hover:bg-sky-500 hover:text-white transition-colors">
                        {style}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label htmlFor="custom-prompt" className="text-lg font-semibold text-slate-200 mb-2 block">Instructions Personnalisées</label>
                  <textarea 
                    id="custom-prompt"
                    value={editPrompt}
                    onChange={(e) => setEditPrompt(e.target.value)}
                    placeholder="Ex: Changer le bardage en bois, ajouter de la végétation..."
                    className="w-full h-32 bg-slate-900/70 border border-slate-700 rounded-lg p-3 focus:ring-2 focus:ring-sky-500 focus:outline-none transition text-slate-200 resize-y"
                  />
                </div>
                {editError && <p className="text-red-400 text-sm">{editError}</p>}
              </div>
            </div>

            <div className="flex justify-end items-center gap-4 p-4 border-t border-slate-700 flex-shrink-0">
              <button onClick={handleCloseModal} disabled={isSubmittingEdit} className="px-6 py-2 text-slate-300 hover:text-white transition-colors rounded-lg disabled:opacity-50">Annuler</button>
              <button 
                onClick={handleApplyEdit} 
                disabled={isSubmittingEdit || !editPrompt}
                className="w-48 bg-gradient-to-r from-sky-500 to-cyan-400 text-white font-bold py-2 px-4 rounded-lg hover:from-sky-600 hover:to-cyan-500 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center shadow-lg hover:shadow-cyan-500/50"
              >
                 {isSubmittingEdit ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Modification...
                  </>
                ) : (
                  'Appliquer'
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
