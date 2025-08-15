import { Metric } from '../types';

const SMALL_W = 160;
const SMALL_H = 120;

export function downscaleToGray(imageElement: HTMLCanvasElement | HTMLVideoElement): Uint8Array {
  const canvas = document.createElement('canvas');
  canvas.width = SMALL_W;
  canvas.height = SMALL_H;
  
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('Failed to get canvas context');
  
  ctx.drawImage(imageElement, 0, 0, SMALL_W, SMALL_H);
  const { data } = ctx.getImageData(0, 0, SMALL_W, SMALL_H);
  
  const gray = new Uint8Array(SMALL_W * SMALL_H);
  for (let i = 0, j = 0; i < data.length; i += 4, j++) {
    // Luma approximation
    gray[j] = (data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114) | 0;
  }
  
  return gray;
}

export function diffScore(gray1: Uint8Array, gray2: Uint8Array): number {
  let accumulator = 0;
  const length = gray1.length;
  
  for (let i = 0; i < length; i++) {
    accumulator += Math.abs(gray1[i] - gray2[i]);
  }
  
  const mean = accumulator / length; // 0..255
  return (mean / 255) * 100;
}

export async function detectPersonOnCanvas(
  canvas: HTMLCanvasElement,
  mode: string
): Promise<{ hasPerson: boolean }> {
  if (mode !== 'person') {
    return { hasPerson: true }; // Fallback - don't filter activity
  }

  // Face detection is experimental and may not be available
  try {
    if ('FaceDetector' in window) {
      const faceDetector = new (window as any).FaceDetector({ fastMode: true });
      const faces = await faceDetector.detect(canvas);
      return { hasPerson: faces && faces.length > 0 };
    }
  } catch (error) {
    console.warn('Face detection not available:', error);
  }
  
  return { hasPerson: true }; // Fallback
}

export function smoothActive(metrics: Metric[], windowSize: number): number[] {
  if (windowSize <= 1) {
    return metrics.map(m => m.active ? 1 : 0);
  }

  const activeArray = metrics.map(m => m.active ? 1 : 0);
  const smoothed = new Array(activeArray.length).fill(0);
  const halfWindow = Math.floor(windowSize / 2);

  for (let i = 0; i < activeArray.length; i++) {
    let sum = 0;
    let count = 0;
    
    for (let j = i - halfWindow; j <= i + halfWindow; j++) {
      if (j < 0 || j >= activeArray.length) continue;
      sum += activeArray[j];
      count++;
    }
    
    smoothed[i] = sum >= Math.ceil(count / 2) ? 1 : 0;
  }
  
  return smoothed;
}

export function computeActivityPercentage(metrics: Metric[], windowSize: number): number {
  if (!metrics.length) return 0;
  
  const smoothed = smoothActive(metrics, windowSize);
  const activeFrames = smoothed.reduce((acc, active) => acc + (active ? 1 : 0), 0);
  
  return (activeFrames / smoothed.length) * 100;
}