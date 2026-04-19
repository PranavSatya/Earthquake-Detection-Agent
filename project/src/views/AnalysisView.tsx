import { TrendingUp, Calendar, BarChart3 } from 'lucide-react';
import { RISK_COLORS, RISK_LABELS } from '../types';
import type { SeismicEvent, RiskLevel } from '../types';

interface AnalysisViewProps {
  events: SeismicEvent[];
}

function MagnitudeBar({ event }: { event: SeismicEvent }) {
  const color = RISK_COLORS[event.risk_level as RiskLevel];
  const pct = Math.min(100, (event.magnitude / 9) * 100);
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs font-mono w-6" style={{ color: '#4a7fa5' }}>{event.magnitude.toFixed(1)}</span>
      <div className="flex-1 h-3 rounded-full" style={{ background: '#07122a' }}>
        <div
          className="h-full rounded-full"
          style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${color}80, ${color})`, boxShadow: event.risk_level >= 3 ? `0 0 6px ${color}60` : 'none' }}
        />
      </div>
      <span className="text-xs w-16 text-right" style={{ color: '#64748b' }}>
        {new Date(event.detected_at).toLocaleTimeString()}
      </span>
    </div>
  );
}

function RiskDistribution({ events }: { events: SeismicEvent[] }) {
  const counts = [0, 1, 2, 3, 4].map(level => events.filter(e => e.risk_level === level).length);
  const max = Math.max(...counts, 1);
  return (
    <div className="rounded-xl p-4" style={{ background: '#0a1628', border: '1px solid #1a2e4a' }}>
      <div className="text-xs font-semibold uppercase tracking-wider mb-4" style={{ color: '#94a3b8' }}>Risk Level Distribution</div>
      <div className="flex items-end justify-around gap-2 h-32">
        {counts.map((count, level) => {
          const color = RISK_COLORS[level as RiskLevel];
          const heightPct = (count / max) * 100;
          return (
            <div key={level} className="flex flex-col items-center gap-1 flex-1">
              <span className="text-xs font-bold" style={{ color }}>{count}</span>
              <div
                className="w-full rounded-t transition-all duration-700"
                style={{
                  height: `${Math.max(4, heightPct)}%`,
                  background: `linear-gradient(180deg, ${color}, ${color}60)`,
                  boxShadow: count > 0 ? `0 -2px 8px ${color}40` : 'none',
                  minHeight: 4,
                }}
              />
              <span className="text-xs font-medium" style={{ color: '#64748b' }}>{RISK_LABELS[level as RiskLevel]}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function MagnitudeTimeline({ events }: { events: SeismicEvent[] }) {
  const sorted = [...events].sort((a, b) => new Date(a.detected_at).getTime() - new Date(b.detected_at).getTime());
  const maxMag = Math.max(...sorted.map(e => e.magnitude), 1);
  const W = 100;
  const H = 80;
  const pad = 8;

  if (sorted.length < 2) return (
    <div className="flex items-center justify-center h-24" style={{ color: '#334155' }}>
      <p className="text-sm">Not enough data yet</p>
    </div>
  );

  const points = sorted.map((e, i) => {
    const x = pad + (i / (sorted.length - 1)) * (W - pad * 2);
    const y = H - pad - (e.magnitude / maxMag) * (H - pad * 2);
    return { x, y, event: e };
  });

  const pathD = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ height: 100 }}>
      <defs>
        <linearGradient id="timeline-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#00d4ff" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#00d4ff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${pathD} L ${points[points.length-1].x} ${H} L ${points[0].x} ${H} Z`} fill="url(#timeline-grad)" />
      <path d={pathD} stroke="#00d4ff" strokeWidth="0.8" fill="none" opacity="0.7" />
      {points.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={1.5} fill={RISK_COLORS[p.event.risk_level as RiskLevel]} opacity={0.9} />
      ))}
    </svg>
  );
}

export function AnalysisView({ events }: AnalysisViewProps) {
  const totalEvents = events.length;
  const avgMag = totalEvents > 0 ? events.reduce((s, e) => s + e.magnitude, 0) / totalEvents : 0;
  const maxMag = totalEvents > 0 ? Math.max(...events.map(e => e.magnitude)) : 0;
  const criticalCount = events.filter(e => e.risk_level >= 3).length;

  return (
    <div className="h-full overflow-y-auto p-4 space-y-4">
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: 'Total Events', value: totalEvents.toString(), color: '#00d4ff', icon: BarChart3 },
          { label: 'Avg Magnitude', value: avgMag.toFixed(2), color: '#f59e0b', icon: TrendingUp },
          { label: 'Max Magnitude', value: maxMag.toFixed(1), color: '#ef4444', icon: TrendingUp },
          { label: 'High Risk Events', value: criticalCount.toString(), color: '#ff0040', icon: Calendar },
        ].map(({ label, value, color, icon: Icon }) => (
          <div key={label} className="rounded-xl p-3 flex items-start gap-3" style={{ background: '#0a1628', border: '1px solid #1a2e4a' }}>
            <div className="p-1.5 rounded-lg" style={{ background: `${color}15`, border: `1px solid ${color}30` }}>
              <Icon size={14} style={{ color }} />
            </div>
            <div>
              <div className="text-xs mb-0.5" style={{ color: '#4a7fa5' }}>{label}</div>
              <div className="text-xl font-black font-mono" style={{ color }}>{value}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <RiskDistribution events={events} />
        <div className="rounded-xl p-4" style={{ background: '#0a1628', border: '1px solid #1a2e4a' }}>
          <div className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: '#94a3b8' }}>Magnitude Timeline</div>
          <MagnitudeTimeline events={events} />
          <div className="text-xs text-center mt-1" style={{ color: '#334155' }}>Chronological event magnitude progression</div>
        </div>
      </div>

      <div className="rounded-xl p-4" style={{ background: '#0a1628', border: '1px solid #1a2e4a' }}>
        <div className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: '#94a3b8' }}>Recent Magnitude Distribution</div>
        <div className="space-y-1.5">
          {events.slice(0, 12).map(ev => (
            <MagnitudeBar key={ev.id} event={ev} />
          ))}
          {events.length === 0 && (
            <div className="text-center py-6 text-sm" style={{ color: '#334155' }}>
              No seismic events recorded yet. Trigger an event from the Dashboard.
            </div>
          )}
        </div>
      </div>

      <div className="rounded-xl overflow-hidden" style={{ border: '1px solid #1a2e4a' }}>
        <div className="px-4 py-2.5" style={{ background: '#0f1e35', borderBottom: '1px solid #1a2e4a' }}>
          <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: '#94a3b8' }}>Event Log</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr style={{ background: '#0a1628' }}>
                {['Time', 'Magnitude', 'Risk Level', 'Confidence', 'PGA (g)', 'PGV (cm/s)', 'Location', 'Duration (s)'].map(h => (
                  <th key={h} className="text-left px-3 py-2 font-semibold" style={{ color: '#4a7fa5' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {events.slice(0, 20).map((ev, i) => {
                const c = RISK_COLORS[ev.risk_level as RiskLevel];
                return (
                  <tr key={ev.id} style={{ background: i % 2 === 0 ? '#070d1f' : '#0a1225', borderBottom: '1px solid #1a2e4a' }}>
                    <td className="px-3 py-1.5 font-mono" style={{ color: '#64748b' }}>
                      {new Date(ev.detected_at).toLocaleTimeString()}
                    </td>
                    <td className="px-3 py-1.5 font-mono font-bold" style={{ color: c }}>M {ev.magnitude.toFixed(1)}</td>
                    <td className="px-3 py-1.5">
                      <span className="px-1.5 py-0.5 rounded font-medium" style={{ background: `${c}18`, color: c }}>
                        {RISK_LABELS[ev.risk_level as RiskLevel]}
                      </span>
                    </td>
                    <td className="px-3 py-1.5 font-mono" style={{ color: '#64748b' }}>{(ev.confidence * 100).toFixed(1)}%</td>
                    <td className="px-3 py-1.5 font-mono" style={{ color: '#64748b' }}>{ev.pga?.toFixed(4) ?? '—'}</td>
                    <td className="px-3 py-1.5 font-mono" style={{ color: '#64748b' }}>{ev.pgv?.toFixed(4) ?? '—'}</td>
                    <td className="px-3 py-1.5" style={{ color: '#4a7fa5' }}>{ev.location_name?.split(',')[0] ?? 'Unknown'}</td>
                    <td className="px-3 py-1.5 font-mono" style={{ color: '#64748b' }}>{ev.duration_seconds?.toFixed(1) ?? '—'}</td>
                  </tr>
                );
              })}
              {events.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center" style={{ color: '#334155' }}>
                    No events recorded yet
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
