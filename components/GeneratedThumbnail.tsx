import React from 'react';
import { SpinnerIcon, DownloadIcon } from './IconComponents';

interface GeneratedThumbnailProps {
  imageUrl: string | null;
  isLoading: boolean;
  error: string | null;
}

export const GeneratedThumbnail: React.FC<GeneratedThumbnailProps> = ({ imageUrl, isLoading, error }) => {
  const downloadImage = () => {
    if (imageUrl) {
      const link = document.createElement('a');
      link.href = `data:image/png;base64,${imageUrl}`;
      link.download = `thumbnail_genius_${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };
  
  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-6 w-full h-full flex flex-col justify-center items-center">
      <h3 className="text-lg font-semibold text-gray-900 mb-4 self-start">Generated Thumbnail</h3>
      <div className="aspect-video w-full bg-gray-100 rounded-lg flex justify-center items-center overflow-hidden">
        {isLoading && (
          <div className="flex flex-col items-center text-gray-600">
            <SpinnerIcon className="h-10 w-10 text-brand-purple" />
            <p className="mt-4 text-center">Generating your masterpiece... <br/> This may take a moment.</p>
          </div>
        )}
        {error && !isLoading && (
          <div className="text-center text-red-600 p-4">
            <p className="font-semibold">Oops! Something went wrong.</p>
            <p className="text-sm">{error}</p>
          </div>
        )}
        {!isLoading && !error && imageUrl && (
          <img src={`data:image/png;base64,${imageUrl}`} alt="Generated thumbnail" className="w-full h-full object-contain" />
        )}
        {!isLoading && !error && !imageUrl && (
          <div className="text-center text-gray-500">
            <p>Your thumbnail will appear here.</p>
            <p className="text-sm">Fill out the details and click "Generate".</p>
          </div>
        )}
      </div>
      {imageUrl && !isLoading && (
        <button
          onClick={downloadImage}
          className="mt-6 w-full flex items-center justify-center px-6 py-3 text-sm font-semibold rounded-xl text-gray-700 bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-all border border-gray-300"
        >
          <DownloadIcon />
          Download Thumbnail
        </button>
      )}
    </div>
  );
};