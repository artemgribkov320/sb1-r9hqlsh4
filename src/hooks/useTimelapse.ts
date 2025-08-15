import { useState, useCallback, useRef } from 'react';
import { FrameData, SegmentData, Metric, CameraSettings, TimestampSettings, AnalysisSettings } from '../types';
import { idbPut, idbGet, idbKeys, idbDel, idbClear, FR_STORE, SG_STORE, MT_STORE } from '../utils/database';
import { drawTimestamp } from '../utils/timestamp';
import { downscaleToGray, diffScore, detectPersonOnCanvas, computeActivityPercentage } from '../utils/analysis';
import { createVideoFromFrames, concatenateVideos } from '../utils/ffmpeg';

export const useTimelapse = () => {
  const [frames, setFrames] = useState<FrameData[]>([]);
  const [segments, setSegments] = useState<SegmentData[]>([]);
  const [metrics, setMetrics] = useState<Metric[]>([]);
  const [isCapturing, setIsCapturing] = useState(false);
  const [frameCount, setFrameCount] = useState(0);
  const [liveScore, setLiveScore] = useState('—');
  const [finalPercentage, setFinalPercentage] = useState('—');
  const [progress, setProgress] = useState(0);
  const [progressVisible, setProgressVisible] = useState(false);
  
  const intervalRef = useRef<number | null>(null);
  const prevGrayRef = useRef<Uint8Array | null>(null);

  const captureFrame = useCallback(async (
    video: HTMLVideoElement,
    cameraSettings: CameraSettings,
    timestampSettings: TimestampSettings,
    analysisSettings: AnalysisSettings
  ) => {
    if (!video.videoWidth) return;

    // Create main canvas with timestamp
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0);
    drawTimestamp(ctx, canvas.width, canvas.height, timestampSettings);

    // Save frame
    const blob = await new Promise<Blob>((resolve) => {
      canvas.toBlob((b) => resolve(b!), 'image/jpeg', 0.8);
    });

    const key = `f-${Date.now()}-${String(frameCount).padStart(6, '0')}`;
    await idbPut(FR_STORE, key, blob);

    // Analysis - use clean canvas without timestamp
    const cleanCanvas = document.createElement('canvas');
    cleanCanvas.width = video.videoWidth;
    cleanCanvas.height = video.videoHeight;
    const cleanCtx = cleanCanvas.getContext('2d');
    if (!cleanCtx) return;
    
    cleanCtx.drawImage(video, 0, 0);
    
    const currentGray = downscaleToGray(cleanCanvas);
    let score = 0;
    
    if (prevGrayRef.current) {
      score = diffScore(prevGrayRef.current, currentGray);
    }
    prevGrayRef.current = currentGray;

    const active = score >= analysisSettings.threshold ? 1 : 0;
    const { hasPerson } = await detectPersonOnCanvas(cleanCanvas, analysisSettings.mode);
    const finalActive = analysisSettings.mode === 'person' && !hasPerson ? 0 : active;

    const metric: Metric = {
      ts: Date.now(),
      score: Number(score.toFixed(2)),
      active: finalActive,
      person: hasPerson ? 1 : 0,
    };

    await idbPut(MT_STORE, key, metric);

    // Update UI
    const newFrameCount = frameCount + 1;
    setFrameCount(newFrameCount);
    setFrames(prev => [...prev, { key, blob, timestamp: Date.now() }]);
    
    const activityText = finalActive ? 'WORK' : 'IDLE';
    const personText = analysisSettings.mode === 'person' ? (hasPerson ? ' · PERSON' : ' · NOPERS') : '';
    setLiveScore(`${metric.score.toFixed(1)}% · ${activityText}${personText}`);

    // Auto checkpoint
    if (newFrameCount > 0 && newFrameCount % cameraSettings.checkpointN === 0) {
      await buildSegment(cameraSettings, analysisSettings);
    }

    // Update metrics and chart
    const allMetrics = await loadAllMetrics();
    setMetrics(allMetrics);
    
    const percentage = computeActivityPercentage(allMetrics, analysisSettings.window);
    setFinalPercentage(percentage.toFixed(1) + '%');
  }, [frameCount]);

  const buildSegment = useCallback(async (
    cameraSettings: CameraSettings,
    analysisSettings: AnalysisSettings
  ) => {
    const frameKeys = (await idbKeys(FR_STORE)).sort();
    if (!frameKeys.length) return;

    setProgressVisible(true);
    setProgress(0);

    try {
      const frameBlobs: Blob[] = [];
      for (const key of frameKeys) {
        const blob = await idbGet(FR_STORE, key);
        if (blob) frameBlobs.push(blob);
      }

      const segmentName = `seg-${Date.now()}.mp4`;
      const videoData = await createVideoFromFrames(
        frameBlobs,
        segmentName,
        {
          quality: cameraSettings.quality,
          fpsOut: cameraSettings.fpsOut,
          intervalSec: Math.max(2, cameraSettings.interval),
        },
        (ratio) => setProgress(ratio * 100)
      );

      const segmentBlob = new Blob([videoData], { type: 'video/mp4' });
      await idbPut(SG_STORE, segmentName, segmentBlob);

      // Clear used frames and metrics
      for (const key of frameKeys) {
        await idbDel(FR_STORE, key);
        await idbDel(MT_STORE, key);
      }

      setFrames([]);
      setFrameCount(0);
      setSegments(prev => [...prev, { key: segmentName, blob: segmentBlob, timestamp: Date.now() }]);

      // Recalculate metrics
      const allMetrics = await loadAllMetrics();
      setMetrics(allMetrics);
      
      const percentage = computeActivityPercentage(allMetrics, analysisSettings.window);
      setFinalPercentage(percentage.toFixed(1) + '%');

    } catch (error: any) {
      console.error('Error building segment:', error);
      throw error;
    } finally {
      setProgressVisible(false);
    }
  }, []);

  const buildFinal = useCallback(async (cameraSettings: CameraSettings) => {
    setProgressVisible(true);
    setProgress(0);

    try {
      const videoBlobs: Blob[] = [];
      const videoNames: string[] = [];

      // Add current frames as temporary video if any
      const frameKeys = (await idbKeys(FR_STORE)).sort();
      if (frameKeys.length > 0) {
        const frameBlobs: Blob[] = [];
        for (const key of frameKeys) {
          const blob = await idbGet(FR_STORE, key);
          if (blob) frameBlobs.push(blob);
        }

        const tempVideoData = await createVideoFromFrames(
          frameBlobs,
          'temp_last.mp4',
          {
            quality: cameraSettings.quality,
            fpsOut: cameraSettings.fpsOut,
            intervalSec: Math.max(2, cameraSettings.interval),
          },
          (ratio) => setProgress(ratio * 0.5)
        );

        videoBlobs.push(new Blob([tempVideoData], { type: 'video/mp4' }));
        videoNames.push('temp_last.mp4');
      }

      // Add existing segments
      const segmentKeys = (await idbKeys(SG_STORE)).sort();
      for (const key of segmentKeys) {
        const blob = await idbGet(SG_STORE, key);
        if (blob) {
          videoBlobs.push(blob);
          videoNames.push(key);
        }
      }

      if (videoBlobs.length === 0) {
        throw new Error('Нечего собирать');
      }

      const finalVideoData = await concatenateVideos(
        videoBlobs,
        videoNames,
        'final.mp4',
        (ratio) => setProgress(50 + ratio * 50)
      );

      // Download the final video
      const blob = new Blob([finalVideoData], { type: 'video/mp4' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'timelapse_final.mp4';
      a.click();
      URL.revokeObjectURL(url);

    } catch (error: any) {
      console.error('Error building final video:', error);
      throw error;
    } finally {
      setProgressVisible(false);
    }
  }, []);

  const startCapturing = useCallback((
    video: HTMLVideoElement,
    cameraSettings: CameraSettings,
    timestampSettings: TimestampSettings,
    analysisSettings: AnalysisSettings
  ) => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    // Capture first frame immediately
    captureFrame(video, cameraSettings, timestampSettings, analysisSettings);

    // Set up interval for subsequent captures
    const intervalMs = Math.max(2, cameraSettings.interval) * 1000;
    intervalRef.current = window.setInterval(() => {
      captureFrame(video, cameraSettings, timestampSettings, analysisSettings);
    }, intervalMs);

    setIsCapturing(true);
  }, [captureFrame]);

  const stopCapturing = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setIsCapturing(false);
  }, []);

  const deleteFrame = useCallback(async (key: string) => {
    await idbDel(FR_STORE, key);
    await idbDel(MT_STORE, key);
    
    setFrames(prev => prev.filter(frame => frame.key !== key));
    setFrameCount(prev => prev - 1);
    
    // Update metrics
    const allMetrics = await loadAllMetrics();
    setMetrics(allMetrics);
  }, []);

  const deleteSegment = useCallback(async (key: string) => {
    await idbDel(SG_STORE, key);
    setSegments(prev => prev.filter(segment => segment.key !== key));
  }, []);

  const clearAll = useCallback(async () => {
    await idbClear(FR_STORE);
    await idbClear(SG_STORE);
    await idbClear(MT_STORE);
    
    setFrames([]);
    setSegments([]);
    setMetrics([]);
    setFrameCount(0);
    setLiveScore('—');
    setFinalPercentage('—');
    prevGrayRef.current = null;
  }, []);

  const loadAllMetrics = useCallback(async (): Promise<Metric[]> => {
    const keys = (await idbKeys(MT_STORE)).sort();
    const loadedMetrics: Metric[] = [];
    
    for (const key of keys) {
      const metric = await idbGet(MT_STORE, key);
      if (metric) loadedMetrics.push(metric);
    }
    
    return loadedMetrics;
  }, []);

  const recalculateMetrics = useCallback(async (analysisSettings: AnalysisSettings) => {
    const allMetrics = await loadAllMetrics();
    setMetrics(allMetrics);
    
    const percentage = computeActivityPercentage(allMetrics, analysisSettings.window);
    setFinalPercentage(percentage.toFixed(1) + '%');
  }, [loadAllMetrics]);

  const restoreFromStorage = useCallback(async () => {
    try {
      // Restore frames
      const frameKeys = (await idbKeys(FR_STORE)).sort();
      const loadedFrames: FrameData[] = [];
      for (const key of frameKeys) {
        const blob = await idbGet(FR_STORE, key);
        if (blob) {
          loadedFrames.push({ key, blob, timestamp: Date.now() });
        }
      }
      setFrames(loadedFrames);
      setFrameCount(loadedFrames.length);

      // Restore segments
      const segmentKeys = (await idbKeys(SG_STORE)).sort();
      const loadedSegments: SegmentData[] = [];
      for (const key of segmentKeys) {
        const blob = await idbGet(SG_STORE, key);
        if (blob) {
          loadedSegments.push({ key, blob, timestamp: Date.now() });
        }
      }
      setSegments(loadedSegments);

      // Restore metrics
      const allMetrics = await loadAllMetrics();
      setMetrics(allMetrics);
      
    } catch (error) {
      console.error('Error restoring from storage:', error);
    }
  }, [loadAllMetrics]);

  return {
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
  };
};