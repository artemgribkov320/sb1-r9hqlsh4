import React, { useEffect, useRef } from 'react';
import { Metric } from '../types';

interface ActivityChartProps {
  metrics: Metric[];
}

export const ActivityChart: React.FC<ActivityChartProps> = ({ metrics }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    drawChart();
  }, [metrics]);

  const drawChart = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * window.devicePixelRatio;
    canvas.height = rect.height * window.devicePixelRatio;
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio);

    const width = rect.width;
    const height = rect.height;
    const padding = 8;

    // Clear
    ctx.clearRect(0, 0, width, height);

    if (!metrics.length) return;

    const n = metrics.length;
    const dx = (width - padding * 2) / Math.max(1, n - 1);

    // Draw grid
    ctx.strokeStyle = '#1f1f1f';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let y = 0; y <= 100; y += 20) {
      const yy = height - padding - (y / 100) * (height - padding * 2);
      ctx.moveTo(padding, yy);
      ctx.lineTo(width - padding, yy);
    }
    ctx.stroke();

    // Draw line
    ctx.beginPath();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#2a9d8f';
    
    metrics.forEach((metric, i) => {
      const x = padding + i * dx;
      const y = height - padding - (metric.score / 100) * (height - padding * 2);
      
      if (i === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    });
    ctx.stroke();

    // Draw active points
    ctx.fillStyle = '#2a9d8f';
    metrics.forEach((metric, i) => {
      if (metric.active) {
        const x = padding + i * dx;
        const y = height - padding - (metric.score / 100) * (height - padding * 2);
        
        ctx.beginPath();
        ctx.arc(x, y, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    });
  };

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-36 bg-gray-950 border border-gray-700 rounded-lg"
      style={{ width: '100%', height: '140px' }}
    />
  );
};