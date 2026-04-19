import { Clock, Wifi, WifiOff, AlertTriangle, CheckCircle } from 'lucide-react';
import { RISK_LABELS, RISK_COLORS } from '../../types';
import type { RiskLevel } from '../../types';

interface HeaderProps {
  currentRisk: RiskLevel;
  magnitude: number;
  confidence: number;
  isRunning: boolean;
  location: string;
  activeAlerts: number;
}

export function Header({ currentRisk, magnitude, confidence, isRunning, location, activeAlerts }: HeaderProps) {
  const now = new Date();
  const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const dateStr = now.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
  const riskColor = RISK_COLORS[currentRisk];
  const isPulsing = currentRisk >= 3;

  return (
    <header className="flex-shrink-0 flex items-center px-6 py-3 gap-4" style={{ background: '#070d1f', borderBottom: '1px solid #1a2e4a' }}>
      <div className="flex items-center gap-3 flex-1">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg" style={{ background: `rgba(${currentRisk >= 3 ? '239,68,68' : '34,197,94'},0.08)`, border: `1px solid ${riskColor}40` }}>
          {currentRisk >= 2 ? (
            <AlertTriangle size={14} className={isPulsing ? 'animate-pulse' : ''} style={{ color: riskColor }} />
          ) : (
            <CheckCircle size={14} style={{ color: riskColor }} />
          )}
          <span className="text-xs font-bold tracking-wider" style={{ color: riskColor }}>
            {RISK_LABELS[currentRisk].toUpperCase()}
          </span>
        </div>

        {currentRisk >= 1 && (
          <div className="flex items-center gap-2">
            <div className="font-mono text-lg font-bold tabular-nums" style={{ color: riskColor }}>
              M {magnitude.toFixed(1)}
            </div>
            <div className="text-xs" style={{ color: '#4a7fa5' }}>
              {(confidence * 100).toFixed(0)}% conf.
            </div>
          </div>
        )}

        <div className="text-xs truncate max-w-48" style={{ color: '#4a7fa5' }}>
          {location}
        </div>
      </div>

      <div className="flex items-center gap-4">
        {activeAlerts > 0 && (
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold animate-pulse" style={{ background: 'rgba(239,68,68,0.15)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.3)' }}>
            <AlertTriangle size={12} />
            {activeAlerts} ACTIVE
          </div>
        )}

        <div className="flex items-center gap-1.5">
          {isRunning ? (
            <Wifi size={13} style={{ color: '#00ff88' }} />
          ) : (
            <WifiOff size={13} style={{ color: '#ef4444' }} />
          )}
          <span className="text-xs font-medium" style={{ color: isRunning ? '#00ff88' : '#ef4444' }}>
            {isRunning ? 'ONLINE' : 'OFFLINE'}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <Clock size={13} style={{ color: '#4a7fa5' }} />
          <span className="font-mono text-xs" style={{ color: '#64748b' }}>{timeStr}</span>
          <span className="text-xs" style={{ color: '#334155' }}>{dateStr}</span>
        </div>
      </div>
    </header>
  );
}
