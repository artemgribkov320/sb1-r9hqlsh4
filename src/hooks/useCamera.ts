import { useState, useEffect, useCallback } from 'react';
import { primeCameraPerms, getCameraDevices, startCameraStream } from '../utils/camera';

export const useCamera = () => {
  const [cameras, setCameras] = useState<MediaDeviceInfo[]>([]);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    const initCamera = async () => {
      try {
        await primeCameraPerms();
        const devices = await getCameraDevices();
        setCameras(devices);
      } catch (err: any) {
        setError(err.message);
      }
    };

    initCamera();
  }, []);

  const startCamera = useCallback(async (deviceId: string, resolution: string) => {
    try {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }

      const newStream = await startCameraStream(deviceId, resolution);
      setStream(newStream);
      setError('');
      return newStream;
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  }, [stream]);

  const stopCamera = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
  }, [stream]);

  return {
    cameras,
    stream,
    error,
    startCamera,
    stopCamera,
  };
};