import React from 'react';
import { CameraSettings } from '../types';

interface CameraControlsProps {
  settings: CameraSettings;
  cameras: MediaDeviceInfo[];
  onSettingsChange: (settings: Partial<CameraSettings>) => void;
}

export const CameraControls: React.FC<CameraControlsProps> = ({
  settings,
  cameras,
  onSettingsChange,
}) => {
  return (
    <div className="bg-gray-800 border border-gray-700 p-4 rounded-xl">
      <div className="flex flex-wrap gap-3 mb-4">
        <label className="text-xs text-gray-300 bg-gray-700 border border-gray-600 px-3 py-1 rounded-full">
          Камера
        </label>
        <select
          value={settings.deviceId}
          onChange={(e) => onSettingsChange({ deviceId: e.target.value })}
          className="bg-gray-900 border border-gray-600 text-gray-100 px-3 py-2 rounded-lg text-sm"
        >
          {cameras.map((camera, index) => (
            <option key={camera.deviceId} value={camera.deviceId}>
              {camera.label || `Камера ${index + 1}`}
            </option>
          ))}
        </select>

        <label className="text-xs text-gray-300 bg-gray-700 border border-gray-600 px-3 py-1 rounded-full">
          Разрешение
        </label>
        <select
          value={settings.resolution}
          onChange={(e) => onSettingsChange({ resolution: e.target.value })}
          className="bg-gray-900 border border-gray-600 text-gray-100 px-3 py-2 rounded-lg text-sm"
        >
          <option value="default">Default</option>
          <option value="320x240">320×240</option>
          <option value="640x480">640×480</option>
          <option value="1280x720">1280×720</option>
          <option value="1920x1080">1920×1080</option>
        </select>

        <label className="text-xs text-gray-300 bg-gray-700 border border-gray-600 px-3 py-1 rounded-full">
          Интервал, сек
        </label>
        <input
          type="number"
          min="2"
          max="7200"
          value={settings.interval}
          onChange={(e) => onSettingsChange({ interval: Number(e.target.value) })}
          className="bg-gray-900 border border-gray-600 text-gray-100 px-3 py-2 rounded-lg text-sm w-20"
        />
      </div>

      <div className="flex flex-wrap gap-3">
        <label className="text-xs text-gray-300 bg-gray-700 border border-gray-600 px-3 py-1 rounded-full">
          Качество видео
        </label>
        <select
          value={settings.quality}
          onChange={(e) => onSettingsChange({ quality: e.target.value as any })}
          className="bg-gray-900 border border-gray-600 text-gray-100 px-3 py-2 rounded-lg text-sm"
        >
          <option value="high">High — CRF 18, preset slow</option>
          <option value="medium">Medium — CRF 23, preset veryfast</option>
          <option value="low">Low — CRF 28, preset ultrafast</option>
        </select>

        <label className="text-xs text-gray-300 bg-gray-700 border border-gray-600 px-3 py-1 rounded-full">
          FPS результата
        </label>
        <select
          value={settings.fpsOut}
          onChange={(e) => onSettingsChange({ fpsOut: Number(e.target.value) })}
          className="bg-gray-900 border border-gray-600 text-gray-100 px-3 py-2 rounded-lg text-sm"
        >
          <option value={24}>24</option>
          <option value={30}>30</option>
          <option value={60}>60</option>
        </select>

        <label className="text-xs text-gray-300 bg-gray-700 border border-gray-600 px-3 py-1 rounded-full">
          Чекпоинт через N кадров
        </label>
        <input
          type="number"
          min="10"
          max="1000"
          value={settings.checkpointN}
          onChange={(e) => onSettingsChange({ checkpointN: Number(e.target.value) })}
          className="bg-gray-900 border border-gray-600 text-gray-100 px-3 py-2 rounded-lg text-sm w-24"
        />
      </div>
    </div>
  );
};