import { RISK_LABELS, RISK_COLORS } from '../../types';
import type { RiskLevel } from '../../types';

interface ConfidenceChartProps {
  probabilities: number[];
  activeLevel: RiskLevel;
}

export function ConfidenceChart({ probabilities, activeLevel }: ConfidenceChartProps) {
  return (
    <div className="rounded-xl p-4" style={{ background: '#0a1628', border: '1px solid #1a2e4a' }}>
      <div className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: '#94a3b8' }}>
        Classification Probabilities
      </div>
      <div className="space-y-2">
        {probabilities.map((prob, i) => {
          const level = i as RiskLevel;
          const color = RISK_COLORS[level];
          const isActive = level === activeLevel;
          const pct = (prob * 100).toFixed(1);
          return (
            <div key={i} className="flex items-center gap-2">
              <span className="text-xs w-16 text-right font-medium" style={{ color: isActive ? color : '#4a7fa5' }}>
                {RISK_LABELS[level]}
              </span>
              <div className="flex-1 h-4 rounded overflow-hidden relative" style={{ background: '#07122a' }}>
                <div
                  className="h-full rounded transition-all duration-500"
                  style={{
                    width: `${prob * 100}%`,
                    background: isActive
                      ? `linear-gradient(90deg, ${color}80, ${color})`
                      : `${color}35`,
                    boxShadow: isActive ? `0 0 8px ${color}60` : 'none',
                  }}
                />
                <span className="absolute right-1.5 top-1/2 -translate-y-1/2 text-xs font-mono" style={{ color: isActive ? '#e2e8f0' : '#334155' }}>
                  {pct}%
                </span>
              </div>
            </div>
          );
        })}
      </div>
      <div className="mt-3 pt-3 flex items-center gap-2" style={{ borderTop: '1px solid #1a2e4a' }}>
        <div className="w-2 h-2 rounded-full" style={{ background: '#00d4ff' }} />
        <span className="text-xs" style={{ color: '#4a7fa5' }}>
          Hybrid CNN-LSTM-Transformer ensemble — real-time inference
        </span>
      </div>
    </div>
  );
}
