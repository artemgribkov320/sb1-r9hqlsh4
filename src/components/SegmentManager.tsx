import React from 'react';
import { X } from 'lucide-react';
import { SegmentData } from '../types';

interface SegmentManagerProps {
  segments: SegmentData[];
  onDeleteSegment: (key: string) => void;
}

export const SegmentManager: React.FC<SegmentManagerProps> = ({
  segments,
  onDeleteSegment,
}) => {
  return (
    <div className="bg-gray-800 border border-gray-700 p-4 rounded-xl">
      <div>
        <span className="text-xs text-gray-300 bg-gray-700 border border-gray-600 px-3 py-1 rounded-full">
          Сегменты (чекпоинты)
        </span>
      </div>
      <div className="mt-3">
        {segments.map((segment) => (
          <span key={segment.key} className="inline-flex items-center mr-2 mb-2">
            <span className="inline-block px-2 py-1 rounded-full bg-teal-900 border border-teal-600 text-xs">
              {segment.key.replace('seg-', '')}
            </span>
            <button
              onClick={() => onDeleteSegment(segment.key)}
              className="ml-1 bg-gray-600 hover:bg-gray-500 border border-gray-500 text-white px-1 py-0.5 rounded text-xs transition-colors"
            >
              <X size={10} />
            </button>
          </span>
        ))}
      </div>
    </div>
  );
};