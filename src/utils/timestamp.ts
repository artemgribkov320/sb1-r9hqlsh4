import { TimestampSettings } from '../types';

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

export function formatNow(format: TimestampSettings['format']): string {
  const date = new Date();
  
  if (format === 'iso') {
    return date.toLocaleString();
  }
  
  const YYYY = date.getFullYear();
  const MM = pad(date.getMonth() + 1);
  const DD = pad(date.getDate());
  const hh = pad(date.getHours());
  const mm = pad(date.getMinutes());
  const ss = pad(date.getSeconds());
  
  if (format === 'YYYY-MM-DD HH:mm:ss') {
    return `${YYYY}-${MM}-${DD} ${hh}:${mm}:${ss}`;
  }
  
  if (format === 'DD.MM.YYYY HH:mm:ss') {
    return `${DD}.${MM}.${YYYY} ${hh}:${mm}:${ss}`;
  }
  
  return date.toLocaleString();
}

export function drawTimestamp(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  settings: TimestampSettings
): void {
  if (!settings.enabled) return;

  const text = formatNow(settings.format);
  let fontSize = 18;
  
  if (settings.size === 'medium') fontSize = 24;
  if (settings.size === 'large') fontSize = 32;

  ctx.font = `${fontSize}px system-ui, -apple-system, Segoe UI, Roboto, Ubuntu, Cantarell, Noto Sans, sans-serif`;
  ctx.textBaseline = 'bottom';

  const metrics = ctx.measureText(text);
  const textWidth = metrics.width;
  const textHeight = fontSize * 1.3;
  const padX = 10;
  const padY = 8;
  const margin = 12;

  let x = margin;
  let y = margin + textHeight;

  if (settings.position === 'br') {
    x = width - textWidth - padX * 2 - margin;
    y = height - margin;
  }
  if (settings.position === 'bl') {
    x = margin;
    y = height - margin;
  }
  if (settings.position === 'tr') {
    x = width - textWidth - padX * 2 - margin;
    y = margin + textHeight;
  }

  // Background
  ctx.save();
  ctx.globalAlpha = settings.bgAlpha;
  ctx.fillStyle = settings.bgColor;
  ctx.fillRect(x, y - textHeight, textWidth + padX * 2, textHeight);
  ctx.restore();

  // Text
  ctx.fillStyle = settings.color;
  ctx.fillText(text, x + padX, y - (textHeight - fontSize));
}