interface SHAPEntry {
  feature: string;
  value: number;
  impact: number;
}

interface SHAPChartProps {
  shapValues: SHAPEntry[];
}

export function SHAPChart({ shapValues }: SHAPChartProps) {
  const sorted = [...shapValues].sort((a, b) => Math.abs(b.impact) - Math.abs(a.impact));
  const maxImpact = Math.max(...sorted.map(s => Math.abs(s.impact)), 0.001);

  return (
    <div className="rounded-xl p-4" style={{ background: '#0a1628', border: '1px solid #1a2e4a' }}>
      <div className="mb-3">
        <div className="text-xs font-semibold uppercase tracking-wider" style={{ color: '#94a3b8' }}>
          SHAP Feature Importance
        </div>
        <div className="text-xs mt-0.5" style={{ color: '#334155' }}>
          Contribution of each extracted feature to the risk classification
        </div>
      </div>

      <div className="space-y-2">
        {sorted.map(({ feature, impact, value }) => {
          const isPositive = impact > 0;
          const pct = Math.abs(impact) / maxImpact;
          const color = isPositive ? '#ef4444' : '#22c55e';
          const barWidth = `${pct * 100}%`;

          return (
            <div key={feature} className="flex items-center gap-2">
              <span className="text-xs w-32 text-right truncate" style={{ color: '#64748b' }} title={feature}>
                {feature}
              </span>

              <div className="flex-1 relative h-5 flex items-center">
                <div className="w-px h-full absolute left-1/2" style={{ background: '#1e3a5f', top: 0 }} />
                <div className="absolute left-1/2 top-0 h-full flex items-center" style={isPositive ? { left: '50%' } : { right: '50%', justifyContent: 'flex-end' }}>
                  <div
                    className="h-4 rounded"
                    style={{
                      width: barWidth,
                      background: `${color}90`,
                      border: `1px solid ${color}60`,
                      minWidth: 2,
                      boxShadow: pct > 0.7 ? `0 0 6px ${color}50` : 'none',
                    }}
                  />
                </div>
              </div>

              <div className="flex items-center gap-1.5 w-24">
                <span className="font-mono text-xs" style={{ color }}>
                  {isPositive ? '+' : ''}{impact.toFixed(3)}
                </span>
                <span className="text-xs" style={{ color: '#334155' }}>
                  ({(value * 100).toFixed(0)}%)
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-between mt-3 pt-3" style={{ borderTop: '1px solid #1a2e4a' }}>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-sm" style={{ background: 'rgba(239,68,68,0.6)' }} />
            <span className="text-xs" style={{ color: '#64748b' }}>Increases risk</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-sm" style={{ background: 'rgba(34,197,94,0.6)' }} />
            <span className="text-xs" style={{ color: '#64748b' }}>Decreases risk</span>
          </div>
        </div>
      </div>
    </div>
  );
}
