import React from 'react';

interface ProgressBarProps {
  progress: number;
  visible: boolean;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({ progress, visible }) => {
  if (!visible) return null;

  return (
    <div className="bg-gray-800 border border-gray-700 p-4 rounded-xl">
      <div className="bg-gray-700 rounded-lg overflow-hidden">
        <div
          className="h-2.5 bg-teal-600 transition-all duration-200 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>
      <div className="mt-2 text-xs text-gray-400">
        {progress.toFixed(0)}%
      </div>
    </div>
  );
};