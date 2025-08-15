export interface CameraSettings {
  deviceId: string;
  resolution: string;
  interval: number;
  quality: 'high' | 'medium' | 'low';
  fpsOut: number;
  checkpointN: number;
}

export interface TimestampSettings {
  enabled: boolean;
  format: 'YYYY-MM-DD HH:mm:ss' | 'DD.MM.YYYY HH:mm:ss' | 'iso';
  position: 'br' | 'bl' | 'tr' | 'tl';
  size: 'small' | 'medium' | 'large';
  color: string;
  bgColor: string;
  bgAlpha: number;
}

export interface AnalysisSettings {
  mode: 'motion' | 'person';
  threshold: number;
  window: number;
}

export interface Metric {
  ts: number;
  score: number;
  active: number;
  person: number;
}

export interface FrameData {
  key: string;
  blob: Blob;
  timestamp: number;
}

export interface SegmentData {
  key: string;
  blob: Blob;
  timestamp: number;
}