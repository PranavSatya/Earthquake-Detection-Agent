interface CNNFeatureMapProps {
  features: number[][];
  lstmState: number[];
}

function FeatureCell({ value }: { value: number }) {
  const v = Math.max(0, Math.min(1, value));
  const alpha = 0.15 + v * 0.85;
  return (
    <div
      className="rounded"
      style={{
        background: `rgba(0,212,255,${alpha})`,
        aspectRatio: '1',
        minWidth: 10,
        minHeight: 10,
      }}
      title={v.toFixed(3)}
    />
  );
}

export function CNNFeatureMap({ features, lstmState }: CNNFeatureMapProps) {
  return (
    <div className="rounded-xl p-4" style={{ background: '#0a1628', border: '1px solid #1a2e4a' }}>
      <div className="mb-3">
        <div className="text-xs font-semibold uppercase tracking-wider" style={{ color: '#94a3b8' }}>
          CNN Feature Maps
        </div>
        <div className="text-xs mt-0.5" style={{ color: '#334155' }}>
          Convolutional layer activations — 4 filters × 8 temporal positions
        </div>
      </div>

      <div className="space-y-1.5 mb-4">
        {features.map((row, i) => (
          <div key={i} className="flex items-center gap-2">
            <span className="text-xs w-12 text-right font-mono" style={{ color: '#4a7fa5', fontSize: 9 }}>
              Filter {i + 1}
            </span>
            <div className="grid gap-1 flex-1" style={{ gridTemplateColumns: `repeat(${row.length}, 1fr)` }}>
              {row.map((v, j) => <FeatureCell key={j} value={v} />)}
            </div>
          </div>
        ))}
      </div>

      <div className="pt-3" style={{ borderTop: '1px solid #1a2e4a' }}>
        <div className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: '#94a3b8' }}>
          LSTM Hidden State
        </div>
        <div className="grid grid-cols-16 gap-1" style={{ gridTemplateColumns: `repeat(${lstmState.length}, 1fr)` }}>
          {lstmState.map((v, i) => {
            const normalized = (v + 1) / 2;
            const isPositive = v >= 0;
            return (
              <div
                key={i}
                className="rounded"
                style={{
                  background: isPositive ? `rgba(0,255,136,${normalized * 0.9})` : `rgba(239,68,68,${(1 - normalized) * 0.9})`,
                  height: 14,
                  minWidth: 8,
                }}
                title={`h[${i}]: ${v.toFixed(3)}`}
              />
            );
          })}
        </div>
        <div className="flex items-center gap-3 mt-2">
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded" style={{ background: 'rgba(0,255,136,0.7)' }} />
            <span className="text-xs" style={{ color: '#334155' }}>Positive activation</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded" style={{ background: 'rgba(239,68,68,0.7)' }} />
            <span className="text-xs" style={{ color: '#334155' }}>Negative activation</span>
          </div>
        </div>
      </div>
    </div>
  );
}
