import React, { useRef } from 'react';
import { Upload, Sparkles, Hand, Play, Square } from 'lucide-react';
import { UploadedImage } from '../types';
import { v4 as uuidv4 } from 'uuid';

interface UIProps {
  onImagesUploaded: (newImages: UploadedImage[]) => void;
  imageCount: number;
  isRunning: boolean;
  onToggleRun: () => void;
}

export const UI: React.FC<UIProps> = ({ onImagesUploaded, imageCount, isRunning, onToggleRun }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const files = Array.from(e.target.files);
      
      const promises = files.map(file => {
        return new Promise<UploadedImage>((resolve) => {
          const reader = new FileReader();
          reader.onload = (ev) => {
            resolve({
              id: uuidv4(),
              url: ev.target?.result as string
            });
          };
          reader.readAsDataURL(file);
        });
      });

      Promise.all(promises).then(images => {
        onImagesUploaded(images);
      });
    }
  };

  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-6 z-10">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div className="bg-black/40 backdrop-blur-md p-4 rounded-xl border border-white/10 shadow-[0_0_15px_rgba(234,179,8,0.2)]">
            <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-600 via-yellow-200 to-yellow-600 flex items-center gap-2 drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]">
                <Sparkles className="text-yellow-400" />
                Merry Christmas
            </h1>
            <p className="text-gray-300 text-sm mt-1 max-w-xs">
                Upload photos to fill the gift boxes.
                <br/>
                <span className="text-cyan-300 mt-2 flex items-center gap-2">
                    <Hand size={14} /> 
                    Use hand gestures to control
                </span>
            </p>
            <div className="mt-4 pt-3 border-t border-white/10">
                <p className="text-pink-300 font-serif italic text-sm text-center animate-pulse">
                    The best wishes for my girl MT
                </p>
            </div>
        </div>
        
        {/* Run/Stop Control */}
        <div className="pointer-events-auto">
             <button 
                onClick={onToggleRun}
                className={`flex items-center gap-2 px-4 py-2 rounded-full border transition-all ${
                    isRunning 
                    ? 'bg-red-500/20 border-red-500 text-red-300 hover:bg-red-500/40' 
                    : 'bg-green-500/20 border-green-500 text-green-300 hover:bg-green-500/40'
                }`}
             >
                {isRunning ? <Square size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
                <span className="font-mono text-sm uppercase tracking-wider">{isRunning ? 'Stop' : 'Start'}</span>
             </button>
        </div>
      </div>

      {/* Controls */}
      <div className="pointer-events-auto flex flex-col items-center gap-4">
         {imageCount > 0 && (
             <div className="bg-black/50 backdrop-blur-sm px-4 py-2 rounded-full border border-white/10 text-white text-sm">
                 {imageCount} Memories in Boxes
             </div>
         )}
         
         <button 
            onClick={() => fileInputRef.current?.click()}
            className="group relative px-6 py-3 rounded-full bg-gradient-to-r from-purple-600 to-cyan-600 text-white font-semibold shadow-lg hover:shadow-cyan-500/50 transition-all active:scale-95 flex items-center gap-2 overflow-hidden"
         >
            <div className="absolute inset-0 bg-white/20 group-hover:translate-x-full transition-transform duration-500 ease-in-out skew-x-12 -translate-x-full"></div>
            <Upload size={20} />
            Add Memories
         </button>
         
         <input 
            type="file" 
            ref={fileInputRef} 
            className="hidden" 
            multiple 
            accept="image/*"
            onChange={handleFileChange}
         />
      </div>
    </div>
  );
};