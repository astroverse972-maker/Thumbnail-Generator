import React, { useState, useCallback } from 'react';
import { ImageUploader } from './components/ImageUploader';
import { GeneratedThumbnail } from './components/GeneratedThumbnail';
import { generateThumbnail, analyzeImageForPrompt } from './services/geminiService';
import type { UploadedFile } from './types';
import { SpinnerIcon } from './components/IconComponents';


function App() {
  const [conceptImage, setConceptImage] = useState<UploadedFile | null>(null);
  const [assetImages, setAssetImages] = useState<UploadedFile[]>([]);
  const [prompt, setPrompt] = useState<string>('');
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleConceptChange = useCallback((files: UploadedFile[]) => {
    setConceptImage(files.length > 0 ? files[0] : null);
  }, []);

  const handleAssetsChange = useCallback((files: UploadedFile[]) => {
    setAssetImages(files);
  }, []);

  const handleAnalyze = async () => {
    if (!conceptImage || isAnalyzing) return;

    setIsAnalyzing(true);
    setError(null);
    try {
      const suggestedPrompt = await analyzeImageForPrompt(conceptImage);
      setPrompt(suggestedPrompt);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to analyze image.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleGenerate = async () => {
    if (!prompt || !conceptImage) {
      setError('Please provide a prompt and a concept image.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setGeneratedImage(null);

    try {
      const result = await generateThumbnail(prompt, conceptImage, assetImages);
      setGeneratedImage(result);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  const isGenerateDisabled = isLoading || isAnalyzing || !prompt || !conceptImage;

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800 p-4 sm:p-6 lg:p-8 font-sans">
      <div className="max-w-7xl mx-auto">
        <header className="text-center mb-12">
          <h1 className="text-4xl sm:text-6xl font-bold tracking-tight">
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-600">
              YouTube Thumbnail Genius
            </span>
          </h1>
          <p className="mt-4 text-lg text-gray-600 max-w-2xl mx-auto">
            Craft viral thumbnails in seconds. Just provide a concept, assets, and a prompt, and let AI do the magic.
          </p>
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Controls Column */}
          <div className="flex flex-col gap-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <ImageUploader
                title="1. Concept"
                description="The style guide for the AI."
                onFilesChange={handleConceptChange}
              />
              <ImageUploader
                title="2. Your Assets"
                description="Images to include in the thumbnail."
                onFilesChange={handleAssetsChange}
                multiple
              />
            </div>
            
            <div className="bg-white border border-gray-200 rounded-2xl p-6 w-full">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">3. Describe Your Thumbnail</h3>
              <p className="text-sm text-gray-600 mb-4">
                Analyze your concept for a style prompt, then add content details.
              </p>
              <button
                onClick={handleAnalyze}
                disabled={!conceptImage || isAnalyzing || isLoading}
                className="w-full mb-4 flex items-center justify-center px-6 py-3 text-sm font-semibold rounded-xl text-gray-700 bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-all border border-gray-300"
              >
                {isAnalyzing ? (
                  <>
                    <SpinnerIcon className="animate-spin -ml-1 mr-3 h-5 w-5" /> Analyzing Style...
                  </>
                ) : (
                  'Analyze & Suggest Prompt'
                )}
              </button>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="e.g., 'An epic unboxing of the new SuperPhone X'..."
                className="w-full h-28 p-3 bg-gray-50 border border-gray-300 rounded-md focus:ring-2 focus:ring-brand-purple focus:border-brand-purple transition text-gray-800"
              />
            </div>
            
            <button
              onClick={handleGenerate}
              disabled={isGenerateDisabled}
              className="w-full flex items-center justify-center px-8 py-4 text-lg font-bold rounded-2xl text-gray-800 bg-white/50 backdrop-blur-lg border border-gray-200 shadow-lg hover:bg-white/75 disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none disabled:scale-100 transition-all transform hover:scale-105"
            >
              {isLoading ? (
                <>
                  <SpinnerIcon /> Generating...
                </>
              ) : (
                'Generate Thumbnail'
              )}
            </button>

          </div>

          {/* Result Column */}
          <div className="h-full">
            <GeneratedThumbnail
              isLoading={isLoading}
              error={error}
              imageUrl={generatedImage}
            />
          </div>
        </main>
        
        <footer className="text-center mt-12 py-6 border-t border-gray-200">
            <p className="text-gray-500 text-sm">Powered by Gemini</p>
        </footer>
      </div>
    </div>
  );
}

export default App;