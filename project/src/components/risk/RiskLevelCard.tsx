import { Shield, ShieldAlert, ShieldX, Activity } from 'lucide-react';
import { RISK_LABELS, RISK_COLORS, RISK_BG } from '../../types';
import type { RiskLevel } from '../../types';

interface RiskLevelCardProps {
  riskLevel: RiskLevel;
  magnitude: number;
  confidence: number;
  pga: number;
  pgv: number;
  depth?: number;
}

const RISK_ICONS = [Shield, Shield, Activity, ShieldAlert, ShieldX];
const RISK_DESCRIPTIONS = [
  'No significant seismic activity detected. Background noise within normal parameters.',
  'Minor tremors detected. Generally not felt. No damage expected.',
  'Light earthquake detected. Felt by people at rest. Minor structural effects possible.',
  'Strong earthquake detected. Potential structural damage. Evacuate if advised.',
  'Severe earthquake detected. Major damage expected. Immediate action required.',
];

export function RiskLevelCard({ riskLevel, magnitude, confidence, pga, pgv, depth = 10 }: RiskLevelCardProps) {
  const color = RISK_COLORS[riskLevel];
  const bg = RISK_BG[riskLevel];
  const Icon = RISK_ICONS[riskLevel];
  const isPulsing = riskLevel >= 3;

  return (
    <div className="rounded-xl p-4 flex flex-col gap-3" style={{ background: bg, border: `1px solid ${color}30` }}>
      <div className="flex items-start justify-between">
        <div>
          <div className="text-xs font-semibold uppercase tracking-widest mb-1" style={{ color: color + 'aa' }}>Risk Level</div>
          <div className={`text-3xl font-black tracking-tight ${isPulsing ? 'animate-pulse' : ''}`} style={{ color }}>
            {RISK_LABELS[riskLevel].toUpperCase()}
          </div>
        </div>
        <div className={`p-2.5 rounded-xl ${isPulsing ? 'animate-pulse' : ''}`} style={{ background: color + '18', border: `1px solid ${color}40` }}>
          <Icon size={24} style={{ color }} />
        </div>
      </div>

      <div className="flex items-center gap-3">
        {[0, 1, 2, 3, 4].map(level => (
          <div
            key={level}
            className="flex-1 h-1.5 rounded-full transition-all duration-500"
            style={{
              background: level <= riskLevel ? RISK_COLORS[level as RiskLevel] : '#1a2e4a',
              opacity: level <= riskLevel ? 1 : 0.4,
            }}
          />
        ))}
      </div>

      <p className="text-xs leading-relaxed" style={{ color: '#64748b' }}>
        {RISK_DESCRIPTIONS[riskLevel]}
      </p>

      <div className="grid grid-cols-2 gap-2">
        {[
          { label: 'Magnitude', value: riskLevel > 0 ? `M ${magnitude.toFixed(1)}` : '—', unit: '' },
          { label: 'Confidence', value: (confidence * 100).toFixed(1), unit: '%' },
          { label: 'PGA', value: pga.toFixed(3), unit: ' g' },
          { label: 'PGV', value: pgv.toFixed(3), unit: ' cm/s' },
          { label: 'Depth', value: depth.toFixed(1), unit: ' km' },
        ].map(({ label, value, unit }) => (
          <div key={label} className="px-2.5 py-2 rounded-lg" style={{ background: '#0a1628', border: '1px solid #1a2e4a' }}>
            <div className="text-xs mb-0.5" style={{ color: '#4a7fa5' }}>{label}</div>
            <div className="font-mono text-sm font-semibold" style={{ color: '#e2e8f0' }}>
              {value}{unit}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
