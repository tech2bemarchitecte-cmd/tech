
import React from 'react';

export const Header: React.FC = () => {
  return (
    <header className="bg-slate-900/50 backdrop-blur-sm border-b border-slate-700/50 sticky top-0 z-10">
      <div className="container mx-auto px-4 py-4 md:px-8">
        <h1 className="text-2xl md:text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-sky-400 to-cyan-300">
          Générateur de Rendu Architectural IA
        </h1>
        <p className="text-slate-400 text-sm mt-1">Créez des visualisations professionnelles en quelques secondes</p>
      </div>
    </header>
  );
};
