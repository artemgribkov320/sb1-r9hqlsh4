import React from 'react';
import { TimestampSettings } from '../types';

interface TimestampControlsProps {
  settings: TimestampSettings;
  onSettingsChange: (settings: Partial<TimestampSettings>) => void;
}

export const TimestampControls: React.FC<TimestampControlsProps> = ({
  settings,
  onSettingsChange,
}) => {
  return (
    <div className="bg-gray-800 border border-gray-700 p-4 rounded-xl">
      <div className="flex flex-wrap gap-3">
        <label className="text-xs text-gray-300 bg-gray-700 border border-gray-600 px-3 py-1 rounded-full">
          Таймштамп
        </label>
        <select
          value={settings.enabled ? 'on' : 'off'}
          onChange={(e) => onSettingsChange({ enabled: e.target.value === 'on' })}
          className="bg-gray-900 border border-gray-600 text-gray-100 px-3 py-2 rounded-lg text-sm"
        >
          <option value="on">Вкл</option>
          <option value="off">Выкл</option>
        </select>

        <label className="text-xs text-gray-300 bg-gray-700 border border-gray-600 px-3 py-1 rounded-full">
          Формат
        </label>
        <select
          value={settings.format}
          onChange={(e) => onSettingsChange({ format: e.target.value as any })}
          className="bg-gray-900 border border-gray-600 text-gray-100 px-3 py-2 rounded-lg text-sm"
        >
          <option value="YYYY-MM-DD HH:mm:ss">YYYY-MM-DD HH:mm:ss</option>
          <option value="DD.MM.YYYY HH:mm:ss">DD.MM.YYYY HH:mm:ss</option>
          <option value="iso">ISO (локаль)</option>
        </select>

        <label className="text-xs text-gray-300 bg-gray-700 border border-gray-600 px-3 py-1 rounded-full">
          Позиция
        </label>
        <select
          value={settings.position}
          onChange={(e) => onSettingsChange({ position: e.target.value as any })}
          className="bg-gray-900 border border-gray-600 text-gray-100 px-3 py-2 rounded-lg text-sm"
        >
          <option value="br">Низ-право</option>
          <option value="bl">Низ-лево</option>
          <option value="tr">Верх-право</option>
          <option value="tl">Верх-лево</option>
        </select>

        <label className="text-xs text-gray-300 bg-gray-700 border border-gray-600 px-3 py-1 rounded-full">
          Размер
        </label>
        <select
          value={settings.size}
          onChange={(e) => onSettingsChange({ size: e.target.value as any })}
          className="bg-gray-900 border border-gray-600 text-gray-100 px-3 py-2 rounded-lg text-sm"
        >
          <option value="small">Мелкий</option>
          <option value="medium">Средний</option>
          <option value="large">Крупный</option>
        </select>

        <label className="text-xs text-gray-300 bg-gray-700 border border-gray-600 px-3 py-1 rounded-full">
          Цвет
        </label>
        <input
          type="color"
          value={settings.color}
          onChange={(e) => onSettingsChange({ color: e.target.value })}
          className="bg-gray-900 border border-gray-600 rounded-lg w-12 h-10"
        />

        <label className="text-xs text-gray-300 bg-gray-700 border border-gray-600 px-3 py-1 rounded-full">
          Фон
        </label>
        <input
          type="color"
          value={settings.bgColor}
          onChange={(e) => onSettingsChange({ bgColor: e.target.value })}
          className="bg-gray-900 border border-gray-600 rounded-lg w-12 h-10"
        />

        <label className="text-xs text-gray-300 bg-gray-700 border border-gray-600 px-3 py-1 rounded-full">
          Прозрачность фона
        </label>
        <input
          type="number"
          min="0"
          max="1"
          step="0.05"
          value={settings.bgAlpha}
          onChange={(e) => onSettingsChange({ bgAlpha: Number(e.target.value) })}
          className="bg-gray-900 border border-gray-600 text-gray-100 px-3 py-2 rounded-lg text-sm w-20"
        />
      </div>
    </div>
  );
};