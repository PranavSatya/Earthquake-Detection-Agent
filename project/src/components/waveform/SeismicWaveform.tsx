import { useEffect, useRef } from 'react';
import type { RiskLevel } from '../../types';
import { RISK_COLORS } from '../../types';

interface SeismicWaveformProps {
  dataX: number[];
  dataY: number[];
  dataZ: number[];
  riskLevel: RiskLevel;
  height?: number;
}

const CHANNEL_CONFIG = [
  { label: 'X-Axis', color: '#00d4ff', key: 'dataX' as const },
  { label: 'Y-Axis', color: '#00ff88', key: 'dataY' as const },
  { label: 'Z-Axis', color: '#f59e0b', key: 'dataZ' as const },
];

function drawChannel(
  canvas: HTMLCanvasElement,
  data: number[],
  color: string,
  label: string,
  riskLevel: RiskLevel,
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const W = canvas.width;
  const H = canvas.height;
  const mid = H / 2;
  const scaleY = H * 0.42;

  ctx.clearRect(0, 0, W, H);

  ctx.fillStyle = '#0a1628';
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = '#1a2e4a';
  ctx.lineWidth = 0.5;
  const gridLines = 4;
  for (let i = 1; i < gridLines; i++) {
    const y = (H / gridLines) * i;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }
  const gridCols = 10;
  for (let i = 1; i < gridCols; i++) {
    const x = (W / gridCols) * i;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }

  ctx.strokeStyle = '#1a2e4a';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, mid);
  ctx.lineTo(W, mid);
  ctx.stroke();

  if (data.length < 2) return;

  const maxAmp = Math.max(0.05, ...data.map(Math.abs));
  const normalizedData = data.map(v => v / maxAmp);

  const gradient = ctx.createLinearGradient(0, 0, W, 0);
  gradient.addColorStop(0, color + '40');
  gradient.addColorStop(0.7, color + 'aa');
  gradient.addColorStop(1, color);

  ctx.beginPath();
  ctx.strokeStyle = gradient;
  ctx.lineWidth = 1.5;
  ctx.shadowBlur = riskLevel >= 3 ? 8 : 3;
  ctx.shadowColor = color;

  const step = W / (data.length - 1);
  for (let i = 0; i < data.length; i++) {
    const x = i * step;
    const y = mid - normalizedData[i] * scaleY;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  ctx.shadowBlur = 0;

  ctx.beginPath();
  ctx.strokeStyle = color + '20';
  ctx.lineWidth = 0.5;
  for (let i = 0; i < data.length; i++) {
    const x = i * step;
    const y = mid - normalizedData[i] * scaleY * 0.5;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  ctx.fillStyle = color;
  ctx.font = '10px monospace';
  ctx.fillText(label, 8, 14);

  const lastVal = data[data.length - 1];
  const valStr = lastVal.toFixed(4) + ' g';
  ctx.fillStyle = '#94a3b8';
  ctx.font = '9px monospace';
  ctx.fillText(valStr, W - ctx.measureText(valStr).width - 6, 14);
}

export function SeismicWaveform({ dataX, dataY, dataZ, riskLevel, height = 80 }: SeismicWaveformProps) {
  const canvasRefs = useRef<(HTMLCanvasElement | null)[]>([null, null, null]);
  const riskColor = RISK_COLORS[riskLevel];

  useEffect(() => {
    const datasets = [dataX, dataY, dataZ];
    CHANNEL_CONFIG.forEach((ch, i) => {
      const canvas = canvasRefs.current[i];
      if (!canvas) return;
      drawChannel(canvas, datasets[i], ch.color, ch.label, riskLevel);
    });
  }, [dataX, dataY, dataZ, riskLevel]);

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: '#94a3b8' }}>Live Seismic Waveform</span>
          <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: riskColor }} />
        </div>
        <div className="flex items-center gap-3">
          {CHANNEL_CONFIG.map(ch => (
            <div key={ch.label} className="flex items-center gap-1.5">
              <span className="w-3 h-0.5 rounded" style={{ background: ch.color }} />
              <span className="text-xs" style={{ color: '#64748b' }}>{ch.label}</span>
            </div>
          ))}
        </div>
      </div>
      {CHANNEL_CONFIG.map((_, i) => (
        <canvas
          key={i}
          ref={el => { canvasRefs.current[i] = el; }}
          width={900}
          height={height}
          className="w-full rounded"
          style={{ imageRendering: 'crisp-edges' }}
        />
      ))}
    </div>
  );
}
