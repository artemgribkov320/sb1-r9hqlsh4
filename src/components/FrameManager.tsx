import React from 'react';
import { X } from 'lucide-react';
import { FrameData } from '../types';

interface FrameManagerProps {
  frames: FrameData[];
  onDeleteFrame: (key: string) => void;
}

export const FrameManager: React.FC<FrameManagerProps> = ({ frames, onDeleteFrame }) => {
  return (
    <div className="bg-gray-800 border border-gray-700 p-4 rounded-xl">
      <div>
        <span className="text-xs text-gray-300 bg-gray-700 border border-gray-600 px-3 py-1 rounded-full">
          Кадры
        </span>
      </div>
      <div className="flex flex-wrap gap-2 mt-3">
        {frames.map((frame) => (
          <div key={frame.key} className="relative">
            <img
              src={URL.createObjectURL(frame.blob)}
              alt={`Frame ${frame.key}`}
              className="w-18 h-14 object-cover rounded-lg border border-gray-600"
            />
            <button
              onClick={() => onDeleteFrame(frame.key)}
              className="absolute -top-1.5 -right-1.5 bg-red-600 hover:bg-red-700 text-white border-none rounded-full w-5 h-5 flex items-center justify-center text-sm transition-colors"
            >
              <X size={12} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};