import React, { useState, useEffect, useRef } from 'react';
import { Play, Square, Video, Zap, Trash2 } from 'lucide-react';
import { CameraSettings, TimestampSettings, AnalysisSettings } from './types';
import { useCamera } from './hooks/useCamera';
import { useTimelapse } from './hooks/useTimelapse';
import { CameraControls } from './components/CameraControls';
import { TimestampControls } from './components/TimestampControls';
import { AnalysisControls } from './components/AnalysisControls';
import { ActivityChart } from './components/ActivityChart';
import { VideoPreview, VideoPreviewRef } from './components/VideoPreview';
import { FrameManager } from './components/FrameManager';
import { SegmentManager } from './components/SegmentManager';
import { ProgressBar } from './components/ProgressBar';

function App() {
  const { cameras, stream, error, startCamera } = useCamera();
  const {
    frames,
    segments,
    metrics,
    isCapturing,
    frameCount,
    liveScore,
    finalPercentage,
    progress,
    progressVisible,
    startCapturing,
    stopCapturing,
    buildSegment,
    buildFinal,
    deleteFrame,
    deleteSegment,
    clearAll,
    recalculateMetrics,
    restoreFromStorage,
  } = useTimelapse();

  const videoRef = useRef<VideoPreviewRef>(null);
  const [status, setStatus] = useState('Инициализация...');

  const [cameraSettings, setCameraSettings] = useState<CameraSettings>({
    deviceId: '',
    resolution: '640x480',
    interval: 30,
    quality: 'medium',
    fpsOut: 30,
    checkpointN: 60,
  });

  const [timestampSettings, setTimestampSettings] = useState<TimestampSettings>({
    enabled: true,
    format: 'YYYY-MM-DD HH:mm:ss',
    position: 'br',
    size: 'medium',
    color: '#ffffff',
    bgColor: '#000000',
    bgAlpha: 0.4,
  });

  const [analysisSettings, setAnalysisSettings] = useState<AnalysisSettings>({
    mode: 'motion',
    threshold: 8,
    window: 5,
  });

  useEffect(() => {
    restoreFromStorage();
  }, [restoreFromStorage]);

  useEffect(() => {
    if (cameras.length > 0 && !cameraSettings.deviceId) {
      setCameraSettings(prev => ({ ...prev, deviceId: cameras[0].deviceId }));
    }
  }, [cameras]);

  useEffect(() => {
    if (cameraSettings.deviceId) {
      startCamera(cameraSettings.deviceId, cameraSettings.resolution)
        .then(() => setStatus(`Камера готова (${cameraSettings.resolution})`))
        .catch(() => setStatus('Ошибка камеры'));
    }
  }, [cameraSettings.deviceId, cameraSettings.resolution, startCamera]);

  useEffect(() => {
    const videoElement = videoRef.current?.getVideoElement();
    if (videoElement && stream) {
      videoElement.srcObject = stream;
    }
  }, [stream]);

  const handleStartCapture = () => {
    const videoElement = videoRef.current?.getVideoElement();
    if (!videoElement) {
      setStatus('Видео не готово');
      return;
    }

    startCapturing(videoElement, cameraSettings, timestampSettings, analysisSettings);
    setStatus(`Съемка запущена. Интервал ${cameraSettings.interval} сек`);
  };

  const handleStopCapture = () => {
    stopCapturing();
    setStatus('Съемка остановлена. Кадры сохранены.');
  };

  const handleBuildSegment = async () => {
    try {
      await buildSegment(cameraSettings, analysisSettings);
      setStatus('Сегмент создан');
    } catch (error: any) {
      setStatus(`Ошибка создания сегмента: ${error.message}`);
    }
  };

  const handleBuildFinal = async () => {
    try {
      await buildFinal(cameraSettings);
      setStatus('Финальное видео создано');
    } catch (error: any) {
      setStatus(`Ошибка создания финального видео: ${error.message}`);
    }
  };

  const handleClearAll = async () => {
    if (window.confirm('Удалить ВСЁ: кадры, сегменты и метрики?')) {
      await clearAll();
      setStatus('Все данные очищены');
    }
  };

  const handleRecalculate = () => {
    recalculateMetrics(analysisSettings);
    setStatus('Метрики пересчитаны');
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 p-4">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-xl font-bold mb-4">
          Timelapse Pro — чекпоинты, анализ активности (% работы)
        </h1>

        {error && (
          <div className="bg-red-900/50 border border-red-700 text-red-200 px-4 py-3 rounded-xl mb-4">
            {error}
          </div>
        )}

        <CameraControls
          settings={cameraSettings}
          cameras={cameras}
          onSettingsChange={(updates) =>
            setCameraSettings(prev => ({ ...prev, ...updates }))
          }
        />

        <TimestampControls
          settings={timestampSettings}
          onSettingsChange={(updates) =>
            setTimestampSettings(prev => ({ ...prev, ...updates }))
          }
        />

        <AnalysisControls
          settings={analysisSettings}
          liveScore={liveScore}
          finalPercentage={finalPercentage}
          onSettingsChange={(updates) =>
            setAnalysisSettings(prev => ({ ...prev, ...updates }))
          }
          onRecalculate={handleRecalculate}
        />

        <div className="mb-4">
          <ActivityChart metrics={metrics} />
        </div>

        <VideoPreview ref={videoRef} className="mb-4" />

        <div className="flex flex-wrap gap-3 mb-4">
          <button
            onClick={handleStartCapture}
            disabled={isCapturing || !stream}
            className="flex items-center gap-2 bg-teal-600 hover:bg-teal-700 disabled:bg-gray-600 disabled:opacity-50 text-white px-4 py-2 rounded-lg transition-colors"
          >
            <Play size={16} />
            Start
          </button>

          <button
            onClick={handleStopCapture}
            disabled={!isCapturing}
            className="flex items-center gap-2 bg-red-600 hover:bg-red-700 disabled:bg-gray-600 disabled:opacity-50 text-white px-4 py-2 rounded-lg transition-colors"
          >
            <Square size={16} />
            Stop
          </button>

          <button
            onClick={handleBuildSegment}
            disabled={isCapturing}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:opacity-50 text-white px-4 py-2 rounded-lg transition-colors"
          >
            <Zap size={16} />
            Сделать сегмент
          </button>

          <button
            onClick={handleBuildFinal}
            disabled={frameCount === 0 && segments.length === 0}
            className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 disabled:opacity-50 text-white px-4 py-2 rounded-lg transition-colors"
          >
            <Video size={16} />
            Create Final
          </button>

          <button
            onClick={handleClearAll}
            className="flex items-center gap-2 bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg transition-colors"
          >
            <Trash2 size={16} />
            Clear All
          </button>
        </div>

        <ProgressBar progress={progress} visible={progressVisible} />

        {status && (
          <div className="text-sm text-gray-400 mb-4 min-h-[18px]">
            {status}
          </div>
        )}

        <FrameManager frames={frames} onDeleteFrame={deleteFrame} />

        <SegmentManager segments={segments} onDeleteSegment={deleteSegment} />
      </div>
    </div>
  );
}

export default App;