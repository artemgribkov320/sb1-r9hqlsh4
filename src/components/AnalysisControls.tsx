import React from 'react';
import { AnalysisSettings } from '../types';

interface AnalysisControlsProps {
  settings: AnalysisSettings;
  liveScore: string;
  finalPercentage: string;
  onSettingsChange: (settings: Partial<AnalysisSettings>) => void;
  onRecalculate: () => void;
}

export const AnalysisControls: React.FC<AnalysisControlsProps> = ({
  settings,
  liveScore,
  finalPercentage,
  onSettingsChange,
  onRecalculate,
}) => {
  return (
    <div className="bg-gray-800 border border-gray-700 p-4 rounded-xl">
      <div className="flex flex-wrap gap-3 mb-4">
        <label className="text-xs text-gray-300 bg-gray-700 border border-gray-600 px-3 py-1 rounded-full">
          Режим анализа
        </label>
        <select
          value={settings.mode}
          onChange={(e) => onSettingsChange({ mode: e.target.value as any })}
          className="bg-gray-900 border border-gray-600 text-gray-100 px-3 py-2 rounded-lg text-sm"
        >
          <option value="motion">Motion-only</option>
          <option value="person">Person+Motion</option>
        </select>

        <label className="text-xs text-gray-300 bg-gray-700 border border-gray-600 px-3 py-1 rounded-full">
          Чувствительность
        </label>
        <input
          type="number"
          min="1"
          max="50"
          value={settings.threshold}
          onChange={(e) => onSettingsChange({ threshold: Number(e.target.value) })}
          className="bg-gray-900 border border-gray-600 text-gray-100 px-3 py-2 rounded-lg text-sm w-20"
        />
        <span className="text-xs text-gray-300 bg-gray-700 border border-gray-600 px-3 py-1 rounded-full">
          ↓ выше — строже
        </span>

        <label className="text-xs text-gray-300 bg-gray-700 border border-gray-600 px-3 py-1 rounded-full">
          Окно сглаживания (кадров)
        </label>
        <input
          type="number"
          min="1"
          max="50"
          value={settings.window}
          onChange={(e) => onSettingsChange({ window: Number(e.target.value) })}
          className="bg-gray-900 border border-gray-600 text-gray-100 px-3 py-2 rounded-lg text-sm w-20"
        />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <span className="text-xs text-gray-300 bg-gray-700 border border-gray-600 px-3 py-1 rounded-full">
          Активность сейчас:
        </span>
        <span className="text-xs text-gray-300 bg-gray-700 border border-gray-600 px-3 py-1 rounded-full">
          {liveScore}
        </span>
        <span className="text-xs text-gray-300 bg-gray-700 border border-gray-600 px-3 py-1 rounded-full">
          Итог % работы:
        </span>
        <span className="text-xs text-gray-300 bg-gray-700 border border-gray-600 px-3 py-1 rounded-full">
          {finalPercentage}
        </span>
        <button
          onClick={onRecalculate}
          className="ml-auto bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-lg text-sm transition-colors"
        >
          Пересчитать серию
        </button>
      </div>
    </div>
  );
};