import React, { useState, useCallback } from 'react';
import { generateColoringPage, editImage } from './services/geminiService';
import { ImageDisplay } from './components/ImageDisplay';
import { LoadingSpinner } from './components/LoadingSpinner';

const App: React.FC = () => {
  const [theme, setTheme] = useState<string>('');
  const [editPrompt, setEditPrompt] = useState<string>('');
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [editedImage, setEditedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const getBase64Components = (dataUrl: string): { mimeType: string; base64: string } => {
    const parts = dataUrl.split(',');
    if (parts.length !== 2) throw new Error('Invalid data URL');
    const mimeMatch = parts[0].match(/:(.*?);/);
    if (!mimeMatch || mimeMatch.length < 2) throw new Error('Could not determine mime type');
    
    return {
        mimeType: mimeMatch[1],
        base64: parts[1]
    };
  };

  const handleGenerate = useCallback(async () => {
    if (!theme) {
      setError('Kérlek, adj meg egy témát a színezőhöz!');
      return;
    }
    setIsLoading(true);
    setError(null);
    setGeneratedImage(null);
    setEditedImage(null);
    setEditPrompt('');

    try {
      const base64Image = await generateColoringPage(theme);
      setGeneratedImage(`data:image/png;base64,${base64Image}`);
    } catch (e) {
      console.error(e);
      setError('Hiba történt a kép generálása közben. Az oldal elérte a napi képgenerálási limitet, kérjük nézz vissza holnap.');
    } finally {
      setIsLoading(false);
    }
  }, [theme]);

  const handleEdit = useCallback(async () => {
    const imageToEdit = editedImage || generatedImage;
    if (!imageToEdit) {
      setError('Nincs kép, amit szerkeszteni lehetne. Először generálj egyet!');
      return;
    }
    if (!editPrompt) {
      setError('Kérlek, add meg, hogyan szeretnéd szerkeszteni a képet!');
      return;
    }
    setIsLoading(true);
    setError(null);

    try {
        const { base64, mimeType } = getBase64Components(imageToEdit);
        const newBase64Image = await editImage(base64, mimeType, editPrompt);
        setEditedImage(`data:image/png;base64,${newBase64Image}`);
    } catch (e) {
      console.error(e);
      setError('Hiba történt a kép szerkesztése közben. Az oldal elérte a napi képgenerálási limitet, kérjük nézz vissza holnap.');
    } finally {
      setIsLoading(false);
    }
  }, [editPrompt, generatedImage, editedImage]);

  const currentImage = editedImage || generatedImage;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col items-center p-4 sm:p-6 md:p-8">
      <div className="w-full max-w-4xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl font-bold text-slate-900">AI Színező Generátor</h1>
          <p className="text-lg text-slate-600 mt-2">Készíts egyedi színezőket gyerekeknek!</p>
        </header>

        {error && (
          <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-6" role="alert">
            <p className="font-bold">Hiba</p>
            <p>{error}</p>
          </div>
        )}

        <main className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white p-6 rounded-lg shadow-md border border-slate-200">
            <section id="generator">
              <h2 className="text-2xl font-semibold mb-4 text-slate-800 border-b pb-2">1. Színező Generálása</h2>
              <p className="text-slate-600 mb-4">Írd be, milyen témájú színezőt szeretnél (pl. "dinoszauruszok az űrben", "kutyák a parkban").</p>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={theme}
                  onChange={(e) => setTheme(e.target.value)}
                  placeholder="pl. tanyasi állatok"
                  className="flex-grow p-3 border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                  disabled={isLoading}
                />
                <button
                  onClick={handleGenerate}
                  disabled={isLoading}
                  className="bg-blue-600 text-white font-bold py-3 px-6 rounded-md hover:bg-blue-700 disabled:bg-slate-400 disabled:cursor-not-allowed transition-colors duration-300"
                >
                  {isLoading ? 'Generálás...' : 'Generálás'}
                </button>
              </div>
            </section>
            
            {generatedImage && (
              <section id="editor" className="mt-8">
                <h2 className="text-2xl font-semibold mb-4 text-slate-800 border-b pb-2">2. Kép Szerkesztése</h2>
                <p className="text-slate-600 mb-4">Adj utasításokat a kép módosítására (pl. "adj hozzá egy napot", "legyen vastagabb a vonal").</p>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={editPrompt}
                    onChange={(e) => setEditPrompt(e.target.value)}
                    placeholder="pl. adj hozzá egy pillangót"
                    className="flex-grow p-3 border border-slate-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                    disabled={isLoading}
                  />
                  <button
                    onClick={handleEdit}
                    disabled={isLoading}
                    className="bg-indigo-600 text-white font-bold py-3 px-6 rounded-md hover:bg-indigo-700 disabled:bg-slate-400 disabled:cursor-not-allowed transition-colors duration-300"
                  >
                    {isLoading ? 'Szerkesztés...' : 'Szerkesztés'}
                  </button>
                </div>
              </section>
            )}
          </div>

          <div className="bg-white p-6 rounded-lg shadow-md border border-slate-200 flex flex-col justify-center items-center min-h-[300px] lg:min-h-0">
            {isLoading && <LoadingSpinner />}
            {!isLoading && !currentImage && (
              <div className="text-center text-slate-500">
                <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <p className="mt-2">A generált színező itt fog megjelenni.</p>
              </div>
            )}
            {currentImage && !isLoading && (
              <ImageDisplay imageUrl={currentImage} theme={theme} />
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;