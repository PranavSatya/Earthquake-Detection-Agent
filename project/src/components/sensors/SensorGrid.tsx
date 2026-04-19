import { Cpu, Battery, Wifi, MapPin, Clock } from 'lucide-react';
import type { SensorStation } from '../../types';

interface SensorGridProps {
  stations: SensorStation[];
  activeStationId?: string;
}

function BatteryBar({ level }: { level: number }) {
  const color = level > 60 ? '#22c55e' : level > 30 ? '#f59e0b' : '#ef4444';
  return (
    <div className="flex items-center gap-1.5">
      <Battery size={11} style={{ color }} />
      <div className="w-12 h-1.5 rounded-full" style={{ background: '#1a2e4a' }}>
        <div className="h-full rounded-full" style={{ width: `${level}%`, background: color }} />
      </div>
      <span className="text-xs font-mono" style={{ color: '#64748b' }}>{level.toFixed(0)}%</span>
    </div>
  );
}

function StatusDot({ status }: { status: SensorStation['status'] }) {
  const config = {
    active: { color: '#22c55e', label: 'Online', pulse: true },
    warning: { color: '#f59e0b', label: 'Warning', pulse: false },
    inactive: { color: '#ef4444', label: 'Offline', pulse: false },
  }[status];
  return (
    <div className="flex items-center gap-1">
      <span className={`w-2 h-2 rounded-full ${config.pulse ? 'animate-pulse' : ''}`} style={{ background: config.color }} />
      <span className="text-xs" style={{ color: config.color }}>{config.label}</span>
    </div>
  );
}

const DEVICE_LABELS: Record<string, string> = {
  raspberry_pi: 'Raspberry Pi',
  esp32: 'ESP32',
  arduino: 'Arduino',
};

export function SensorGrid({ stations, activeStationId }: SensorGridProps) {
  return (
    <div className="rounded-xl p-4" style={{ background: '#0a1628', border: '1px solid #1a2e4a' }}>
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: '#94a3b8' }}>Sensor Network</span>
        <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: 'rgba(0,212,255,0.1)', color: '#00d4ff', border: '1px solid rgba(0,212,255,0.2)' }}>
          {stations.filter(s => s.status === 'active').length}/{stations.length} Active
        </span>
      </div>

      <div className="space-y-2">
        {stations.map(station => {
          const isActive = station.id === activeStationId;
          return (
            <div
              key={station.id}
              className="p-2.5 rounded-lg transition-all"
              style={{
                background: isActive ? 'rgba(0,212,255,0.06)' : '#07122a',
                border: isActive ? '1px solid rgba(0,212,255,0.3)' : '1px solid #1a2e4a',
              }}
            >
              <div className="flex items-start justify-between mb-1.5">
                <div className="flex items-center gap-2">
                  <Cpu size={12} style={{ color: isActive ? '#00d4ff' : '#4a7fa5' }} />
                  <span className="text-xs font-semibold" style={{ color: isActive ? '#00d4ff' : '#94a3b8' }}>
                    {station.name}
                  </span>
                  {isActive && (
                    <span className="text-xs px-1.5 py-0.5 rounded font-bold" style={{ background: 'rgba(0,212,255,0.15)', color: '#00d4ff' }}>
                      ACTIVE
                    </span>
                  )}
                </div>
                <StatusDot status={station.status} />
              </div>

              <div className="flex items-center gap-3 flex-wrap">
                <div className="flex items-center gap-1">
                  <MapPin size={10} style={{ color: '#334155' }} />
                  <span className="text-xs" style={{ color: '#334155' }}>{station.location.split(',')[0]}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Wifi size={10} style={{ color: '#334155' }} />
                  <span className="text-xs" style={{ color: '#334155' }}>{DEVICE_LABELS[station.device_type] || station.device_type}</span>
                </div>
                <BatteryBar level={station.battery_level} />
              </div>

              <div className="flex items-center gap-1 mt-1">
                <Clock size={10} style={{ color: '#1e3a5f' }} />
                <span className="text-xs" style={{ color: '#1e3a5f' }}>
                  v{station.firmware_version} — {new Date(station.last_seen).toLocaleTimeString()}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
