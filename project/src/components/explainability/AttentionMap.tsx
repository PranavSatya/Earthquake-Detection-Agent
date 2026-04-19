const SEQ_LABELS = ['t-7', 't-6', 't-5', 't-4', 't-3', 't-2', 't-1', 't'];

interface AttentionMapProps {
  weights: number[][];
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function heatColor(v: number): string {
  const r = Math.round(lerp(7, 0, v) + lerp(0, 239, v));
  const g = Math.round(lerp(18, 212, v * (1 - v) * 4) + lerp(0, 68, v));
  const b = Math.round(lerp(40, 255, 1 - v) * (1 - v * 0.8));
  return `rgb(${r},${g},${b})`;
}

export function AttentionMap({ weights }: AttentionMapProps) {
  const size = weights.length;
  const labels = SEQ_LABELS.slice(SEQ_LABELS.length - size);

  return (
    <div className="rounded-xl p-4" style={{ background: '#0a1628', border: '1px solid #1a2e4a' }}>
      <div className="mb-3">
        <div className="text-xs font-semibold uppercase tracking-wider" style={{ color: '#94a3b8' }}>
          Transformer Attention Weights
        </div>
        <div className="text-xs mt-0.5" style={{ color: '#334155' }}>
          Self-attention heatmap — each cell shows attention from query (row) to key (column)
        </div>
      </div>

      <div className="flex gap-1.5">
        <div className="flex flex-col justify-around" style={{ paddingTop: 16, paddingBottom: 2 }}>
          {labels.map(l => (
            <span key={l} className="text-xs font-mono text-right pr-1" style={{ color: '#4a7fa5', fontSize: 9, lineHeight: '1.2' }}>{l}</span>
          ))}
        </div>

        <div className="flex-1">
          <div className="flex justify-around mb-1">
            {labels.map(l => (
              <span key={l} className="text-xs font-mono" style={{ color: '#4a7fa5', fontSize: 9 }}>{l}</span>
            ))}
          </div>

          <div className="grid gap-0.5" style={{ gridTemplateColumns: `repeat(${size}, 1fr)` }}>
            {weights.map((row, ri) =>
              row.map((val, ci) => (
                <div
                  key={`${ri}-${ci}`}
                  className="rounded-sm transition-all duration-300"
                  style={{
                    background: heatColor(val),
                    aspectRatio: '1',
                    minHeight: 16,
                    opacity: 0.85 + val * 0.15,
                  }}
                  title={`Q:${labels[ri]} → K:${labels[ci]}: ${(val * 100).toFixed(1)}%`}
                />
              ))
            )}
          </div>
        </div>
      </div>

      <div className="mt-3 flex items-center gap-3">
        <div className="flex items-center gap-1">
          <div className="w-12 h-2 rounded" style={{ background: 'linear-gradient(90deg, rgb(7,18,40), rgb(239,68,68))' }} />
        </div>
        <span className="text-xs" style={{ color: '#334155' }}>Low → High attention</span>
      </div>
    </div>
  );
}
