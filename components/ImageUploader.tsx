import React, { useState, useCallback, useId } from 'react';
import type { UploadedFile } from '../types';
import { UploadIcon, TrashIcon } from './IconComponents';

interface ImageUploaderProps {
  onFilesChange: (files: UploadedFile[]) => void;
  title: string;
  description: string;
  multiple?: boolean;
}

const fileToBase64 = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result.split(',')[1]);
      } else {
        reject(new Error('Failed to read file as base64'));
      }
    };
    reader.onerror = (error) => reject(error);
  });

export const ImageUploader: React.FC<ImageUploaderProps> = ({ onFilesChange, title, description, multiple = false }) => {
  const [previews, setPreviews] = useState<UploadedFile[]>([]);
  const inputId = useId();

  const handleFileChange = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(event.target.files || []);
    if (selectedFiles.length === 0) return;

    const processedFiles: UploadedFile[] = await Promise.all(
      selectedFiles.map(async (file: File) => ({
        file,
        previewUrl: URL.createObjectURL(file),
        base64: await fileToBase64(file),
      }))
    );
    
    const newFiles = multiple ? [...previews, ...processedFiles] : [processedFiles[0]];
    setPreviews(newFiles);
    onFilesChange(newFiles);
  }, [multiple, onFilesChange, previews]);

  const removeFile = (indexToRemove: number) => {
    const newFiles = previews.filter((_, index) => index !== indexToRemove);
    setPreviews(newFiles);
    onFilesChange(newFiles);
  };

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-6 w-full h-full">
      <h3 className="text-lg font-semibold text-gray-900 mb-1">{title}</h3>
      <p className="text-sm text-gray-600 mb-4">{description}</p>
      
      <div className="mt-2 flex justify-center rounded-lg border border-dashed border-gray-300 px-6 py-10">
        <div className="text-center">
          <UploadIcon className="mx-auto h-10 w-10 text-gray-400" />
          <div className="mt-4 flex text-sm leading-6 text-gray-500">
            <label
              htmlFor={inputId}
              className="relative cursor-pointer rounded-md font-semibold text-brand-purple hover:text-brand-pink"
            >
              <span>Upload file(s)</span>
              <input 
                id={inputId} 
                name={inputId} 
                type="file" 
                className="sr-only" 
                accept="image/png, image/jpeg, image/webp"
                multiple={multiple}
                onChange={handleFileChange}
              />
            </label>
            <p className="pl-1">or drag and drop</p>
          </div>
          <p className="text-xs leading-5 text-gray-500">PNG, JPG, WEBP up to 10MB</p>
        </div>
      </div>
      
      {previews.length > 0 && (
        <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 gap-4">
          {previews.map((file, index) => (
            <div key={index} className="relative group">
              <img
                src={file.previewUrl}
                alt={`preview ${index}`}
                className="h-24 w-full object-cover rounded-md"
                onLoad={() => URL.revokeObjectURL(file.previewUrl)}
              />
              <button
                onClick={() => removeFile(index)}
                className="absolute top-1 right-1 bg-white/60 text-black rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm"
                aria-label="Remove file"
              >
                <TrashIcon className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};