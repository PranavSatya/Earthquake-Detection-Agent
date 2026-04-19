import { useEffect, useRef, useState } from 'react';
import { Zap, TrendingUp, Clock, Play, Square } from 'lucide-react';
import { SeismicWaveform } from '../components/waveform/SeismicWaveform';
import { RiskLevelCard } from '../components/risk/RiskLevelCard';
import { ConfidenceChart } from '../components/risk/ConfidenceChart';
import { SensorGrid } from '../components/sensors/SensorGrid';
import { RISK_COLORS, RISK_LABELS } from '../types';
import type { SimulationState, MLResult as MLResultType } from '../hooks/useSeismicSimulation';
import type { SensorStation, SeismicEvent } from '../types';

interface DashboardProps {
  simState: SimulationState;
  mlResult: MLResultType | null;
  stations: SensorStation[];
  recentEvents: SeismicEvent[];
  onTriggerEvent: (magnitude: number) => void;
  onStart: () => void;
  onStop: () => void;
  ipAddress: string;
  setIpAddress: (ip: string) => void;
  isConnected: boolean;
}

function StatChip({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div className="px-3 py-2 rounded-lg" style={{ background: '#0a1628', border: '1px solid #1a2e4a' }}>
      <div className="text-xs mb-0.5" style={{ color: '#4a7fa5' }}>{label}</div>
      <div className="font-mono text-sm font-bold" style={{ color: color || '#e2e8f0' }}>{value}</div>
    </div>
  );
}

function FrequencyBars({ data }: { data: number[] }) {
  const bins = 32;
  const step = Math.floor(data.length / bins);
  const binValues: number[] = [];
  for (let i = 0; i < bins; i++) {
    const slice = data.slice(i * step, (i + 1) * step);
    const avg = slice.length ? slice.reduce((a, b) => a + Math.abs(b), 0) / slice.length : 0;
    binValues.push(avg);
  }
  const max = Math.max(...binValues, 0.001);
  return (
    <div className="flex items-end gap-0.5 h-12">
      {binValues.map((v, i) => {
        const pct = v / max;
        const hue = 200 - pct * 160;
        return (
          <div
            key={i}
            className="flex-1 rounded-t"
            style={{
              height: `${Math.max(4, pct * 100)}%`,
              background: `hsla(${hue},90%,60%,0.8)`,
              transition: 'height 0.1s ease',
            }}
          />
        );
      })}
    </div>
  );
}

export function Dashboard({ simState, mlResult, stations, recentEvents, onTriggerEvent, onStart, onStop, ipAddress, setIpAddress, isConnected }: DashboardProps) {
  const [triggerMag, setTriggerMag] = useState(5.5);
  const prevRiskRef = useRef(0);
  const [flashAlert, setFlashAlert] = useState(false);

  useEffect(() => {
    const curr = mlResult?.riskLevel ?? 0;
    if (curr >= 2 && curr > prevRiskRef.current) {
      setFlashAlert(true);
      setTimeout(() => setFlashAlert(false), 3000);
    }
    prevRiskRef.current = curr;
  }, [mlResult?.riskLevel]);

  const risk = mlResult?.riskLevel ?? 0;
  const riskColor = RISK_COLORS[risk];

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {flashAlert && mlResult && (
        <div className="flex-shrink-0 flex items-center gap-3 px-4 py-2.5 text-sm font-semibold animate-pulse" style={{ background: `${riskColor}22`, borderBottom: `1px solid ${riskColor}60`, color: riskColor }}>
          <Zap size={14} />
          SEISMIC EVENT DETECTED — {RISK_LABELS[risk].toUpperCase()} RISK — M {mlResult.magnitude.toFixed(1)} — {simState.location}
        </div>
      )}

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <div className="grid grid-cols-5 gap-3">
          <StatChip label="Sampling Rate" value="50 Hz" color="#00d4ff" />
          <StatChip label="Buffer Size" value="512 pts" color="#00d4ff" />
          <StatChip label="Latency" value="< 20 ms" color="#00ff88" />
          <StatChip label="Events Today" value={`${recentEvents.length}`} color="#f59e0b" />
          <StatChip label="Uptime" value={`${Math.floor(simState.elapsedMs / 60000)}m ${Math.floor((simState.elapsedMs % 60000) / 1000)}s`} />
        </div>

        <div className="rounded-xl p-4" style={{ background: '#0a1628', border: '1px solid #1a2e4a' }}>
          <SeismicWaveform
            dataX={simState.waveformX}
            dataY={simState.waveformY}
            dataZ={simState.waveformZ}
            riskLevel={risk}
            height={72}
          />
          <div className="mt-3">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs uppercase tracking-wider" style={{ color: '#4a7fa5' }}>Frequency Spectrum</span>
              <span className="text-xs" style={{ color: '#334155' }}>0 – 25 Hz</span>
            </div>
            <FrequencyBars data={simState.waveformX} />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div className="col-span-1">
            {mlResult && (
              <RiskLevelCard
                riskLevel={mlResult.riskLevel}
                magnitude={mlResult.magnitude}
                confidence={mlResult.confidence}
                pga={mlResult.pga}
                pgv={mlResult.pgv}
              />
            )}
          </div>
          <div className="col-span-1">
            {mlResult && (
              <ConfidenceChart
                probabilities={mlResult.probabilities}
                activeLevel={mlResult.riskLevel}
              />
            )}
          </div>
          <div className="col-span-1">
            <SensorGrid stations={stations} activeStationId={simState.currentEvent?.stationId} />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="rounded-xl p-4" style={{ background: '#0a1628', border: '1px solid #1a2e4a' }}>
            <div className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: '#94a3b8' }}>Recent Events</div>
            {recentEvents.length === 0 ? (
              <div className="text-xs text-center py-6" style={{ color: '#334155' }}>No events recorded yet</div>
            ) : (
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {recentEvents.slice(0, 8).map(ev => {
                  const c = RISK_COLORS[ev.risk_level];
                  return (
                    <div key={ev.id} className="flex items-center justify-between py-1.5 px-2 rounded-lg" style={{ background: '#07122a', border: '1px solid #1a2e4a' }}>
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full" style={{ background: c }} />
                        <span className="text-xs font-mono font-semibold" style={{ color: '#e2e8f0' }}>M {ev.magnitude.toFixed(1)}</span>
                        <span className="text-xs" style={{ color: '#4a7fa5' }}>{ev.location_name?.split(',')[0] ?? 'Unknown'}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs px-1.5 py-0.5 rounded font-medium" style={{ background: `${c}18`, color: c }}>
                          {RISK_LABELS[ev.risk_level]}
                        </span>
                        <span className="text-xs" style={{ color: '#334155' }}>
                          {new Date(ev.detected_at).toLocaleTimeString()}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="rounded-xl p-4" style={{ background: '#0a1628', border: '1px solid #1a2e4a' }}>
            <div className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: '#94a3b8' }}>Settings & Controls</div>
            <div className="space-y-3">
              <div className="mb-4">
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs" style={{ color: '#64748b' }}>ESP32 Local IP (Direct Connect)</label>
                  <span className="text-xs font-bold" style={{ color: isConnected ? '#00ff88' : '#ef4444' }}>
                    {isConnected ? 'Connected' : 'Offline'}
                  </span>
                </div>
                <input
                  type="text"
                  placeholder="e.g. 192.168.1.10"
                  value={ipAddress}
                  onChange={(e) => setIpAddress(e.target.value)}
                  className="w-full px-2 py-1.5 rounded text-sm outline-none"
                  style={{ background: '#07122a', color: '#e2e8f0', border: '1px solid #1a2e4a' }}
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs" style={{ color: '#64748b' }}>Trigger Magnitude</label>
                  <span className="font-mono text-sm font-bold" style={{ color: '#00d4ff' }}>M {triggerMag.toFixed(1)}</span>
                </div>
                <input
                  type="range" min="1" max="8" step="0.1"
                  value={triggerMag}
                  onChange={e => setTriggerMag(parseFloat(e.target.value))}
                  className="w-full h-1.5 rounded appearance-none cursor-pointer"
                  style={{ accentColor: '#00d4ff' }}
                />
                <div className="flex justify-between text-xs mt-0.5" style={{ color: '#334155' }}>
                  <span>M1</span><span>M4</span><span>M8</span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => onTriggerEvent(triggerMag)}
                  className="flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-semibold transition-all"
                  style={{ background: 'rgba(239,68,68,0.15)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.3)' }}
                >
                  <Zap size={14} />
                  Trigger Event
                </button>
                <button
                  onClick={simState.isRunning ? onStop : onStart}
                  className="flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-semibold transition-all"
                  style={{
                    background: simState.isRunning ? 'rgba(239,68,68,0.1)' : 'rgba(0,255,136,0.1)',
                    color: simState.isRunning ? '#ef4444' : '#00ff88',
                    border: simState.isRunning ? '1px solid rgba(239,68,68,0.3)' : '1px solid rgba(0,255,136,0.3)',
                  }}
                >
                  {simState.isRunning ? <><Square size={12} />Stop</> : <><Play size={12} />Start</>}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {[3.0, 4.5, 6.0, 7.2].map(m => (
                  <button
                    key={m}
                    onClick={() => onTriggerEvent(m)}
                    className="py-1.5 rounded-lg text-xs font-semibold transition-all"
                    style={{
                      background: '#07122a',
                      color: m >= 6 ? '#ef4444' : m >= 4.5 ? '#f59e0b' : '#84cc16',
                      border: '1px solid #1a2e4a',
                    }}
                  >
                    <TrendingUp size={10} className="inline mr-1" />
                    M{m}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
