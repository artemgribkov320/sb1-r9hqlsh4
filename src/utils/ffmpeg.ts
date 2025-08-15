import { FFmpeg } from '@ffmpeg/ffmpeg';
import { fetchFile } from '@ffmpeg/util';

let ffmpeg: FFmpeg | null = null;
let isLoaded = false;

export async function ensureFFmpeg(onProgress?: (ratio: number) => void): Promise<FFmpeg> {
  if (isLoaded && ffmpeg) {
    return ffmpeg;
  }

  ffmpeg = new FFmpeg();
  
  if (onProgress) {
    ffmpeg.on('progress', ({ progress }) => {
      const ratio = Math.min(1, Math.max(0, progress));
      onProgress(ratio);
    });
  }

  await ffmpeg.load({
    coreURL: 'https://unpkg.com/@ffmpeg/core@0.12.6/dist/ffmpeg-core.js',
  });
  
  isLoaded = true;
  return ffmpeg;
}

export interface VideoOptions {
  quality: 'high' | 'medium' | 'low';
  fpsOut: number;
  intervalSec: number;
}

export function getFFmpegOptions(quality: string): { crf: number; preset: string } {
  switch (quality) {
    case 'high':
      return { crf: 18, preset: 'slow' };
    case 'low':
      return { crf: 28, preset: 'ultrafast' };
    default:
      return { crf: 23, preset: 'veryfast' };
  }
}

export async function createVideoFromFrames(
  frameBlobs: Blob[],
  outputName: string,
  options: VideoOptions,
  onProgress?: (ratio: number) => void
): Promise<Uint8Array> {
  const ffmpegInstance = await ensureFFmpeg(onProgress);
  
  // Write frame files
  for (let i = 0; i < frameBlobs.length; i++) {
    const fileName = `img${String(i).padStart(6, '0')}.jpg`;
    await ffmpegInstance.writeFile(fileName, await fetchFile(frameBlobs[i]));
  }

  const { crf, preset } = getFFmpegOptions(options.quality);
  const inputFramerate = (1 / options.intervalSec).toFixed(5);

  await ffmpegInstance.exec([
    '-framerate', inputFramerate,
    '-i', 'img%06d.jpg',
    '-c:v', 'libx264',
    '-preset', preset,
    '-crf', String(crf),
    '-r', String(options.fpsOut),
    '-pix_fmt', 'yuv420p',
    outputName
  ]);

  const data = await ffmpegInstance.readFile(outputName);
  
  // Cleanup
  for (let i = 0; i < frameBlobs.length; i++) {
    const fileName = `img${String(i).padStart(6, '0')}.jpg`;
    try {
      await ffmpegInstance.deleteFile(fileName);
    } catch (error) {
      console.warn(`Failed to delete ${fileName}:`, error);
    }
  }

  return data as Uint8Array;
}

export async function concatenateVideos(
  videoBlobs: Blob[],
  videoNames: string[],
  outputName: string,
  onProgress?: (ratio: number) => void
): Promise<Uint8Array> {
  const ffmpegInstance = await ensureFFmpeg(onProgress);
  
  // Write video files
  for (let i = 0; i < videoBlobs.length; i++) {
    await ffmpegInstance.writeFile(videoNames[i], await fetchFile(videoBlobs[i]));
  }

  // Create file list
  const fileList = videoNames.map(name => `file '${name}'`).join('\n');
  await ffmpegInstance.writeFile('list.txt', new TextEncoder().encode(fileList));

  await ffmpegInstance.exec([
    '-f', 'concat',
    '-safe', '0',
    '-i', 'list.txt',
    '-c', 'copy',
    outputName
  ]);

  const data = await ffmpegInstance.readFile(outputName);
  
  // Cleanup
  for (const name of videoNames) {
    try {
      await ffmpegInstance.deleteFile(name);
    } catch (error) {
      console.warn(`Failed to delete ${name}:`, error);
    }
  }
  
  try {
    await ffmpegInstance.deleteFile('list.txt');
  } catch (error) {
    console.warn('Failed to delete list.txt:', error);
  }

  return data as Uint8Array;
}