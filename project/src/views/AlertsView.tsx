import { Bell, Check, CheckCheck, Mail, MessageSquare, Smartphone, Volume2, Filter } from 'lucide-react';
import { RISK_COLORS, RISK_LABELS } from '../types';
import type { Alert, RiskLevel } from '../types';
import { useState } from 'react';

interface AlertsViewProps {
  alerts: Alert[];
  onAcknowledge: (id: string) => void;
  onResolve: (id: string) => void;
}

const CHANNEL_ICONS: Record<Alert['alert_type'], React.ComponentType<{ size?: number }>> = {
  sms: MessageSquare,
  email: Mail,
  push: Smartphone,
  local_alarm: Volume2,
};

const CHANNEL_LABELS: Record<Alert['alert_type'], string> = {
  sms: 'SMS',
  email: 'Email',
  push: 'Push',
  local_alarm: 'Alarm',
};

const STATUS_CONFIG = {
  sent: { color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', label: 'Sent' },
  acknowledged: { color: '#00d4ff', bg: 'rgba(0,212,255,0.1)', label: 'Acked' },
  resolved: { color: '#22c55e', bg: 'rgba(34,197,94,0.1)', label: 'Resolved' },
};

function AlertCard({ alert, onAcknowledge, onResolve }: { alert: Alert; onAcknowledge: (id: string) => void; onResolve: (id: string) => void }) {
  const color = RISK_COLORS[alert.risk_level as RiskLevel];
  const status = STATUS_CONFIG[alert.status];
  const Icon = CHANNEL_ICONS[alert.alert_type];

  return (
    <div className="p-3 rounded-xl transition-all" style={{ background: '#0a1628', border: `1px solid ${alert.status === 'sent' ? color + '40' : '#1a2e4a'}` }}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 flex-1">
          <div className="p-2 rounded-lg flex-shrink-0" style={{ background: `${color}18`, border: `1px solid ${color}30` }}>
            <Bell size={14} style={{ color }} />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 flex-wrap mb-0.5">
              <span className="text-sm font-semibold" style={{ color: '#e2e8f0' }}>
                {alert.magnitude ? `M ${alert.magnitude.toFixed(1)} ` : ''}{RISK_LABELS[alert.risk_level as RiskLevel]} Alert
              </span>
              <span className="text-xs px-1.5 py-0.5 rounded font-medium" style={{ background: `${color}18`, color }}>
                {RISK_LABELS[alert.risk_level as RiskLevel]}
              </span>
              <span className="text-xs px-1.5 py-0.5 rounded font-medium" style={{ background: status.bg, color: status.color }}>
                {status.label}
              </span>
            </div>
            <p className="text-xs leading-relaxed" style={{ color: '#64748b' }}>{alert.message}</p>
            <div className="flex items-center gap-3 mt-1.5">
              <div className="flex items-center gap-1">
                <Icon size={11} style={{ color: '#4a7fa5' }} />
                <span className="text-xs" style={{ color: '#4a7fa5' }}>{CHANNEL_LABELS[alert.alert_type]}</span>
              </div>
              <span className="text-xs" style={{ color: '#334155' }}>{new Date(alert.created_at).toLocaleString()}</span>
              {alert.acknowledged_at && (
                <span className="text-xs" style={{ color: '#334155' }}>
                  Acked: {new Date(alert.acknowledged_at).toLocaleTimeString()}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex gap-1.5 flex-shrink-0">
          {alert.status === 'sent' && (
            <button
              onClick={() => onAcknowledge(alert.id)}
              className="flex items-center gap-1 px-2 py-1 rounded-lg text-xs transition-all"
              style={{ background: 'rgba(0,212,255,0.1)', color: '#00d4ff', border: '1px solid rgba(0,212,255,0.2)' }}
            >
              <Check size={11} />Ack
            </button>
          )}
          {alert.status !== 'resolved' && (
            <button
              onClick={() => onResolve(alert.id)}
              className="flex items-center gap-1 px-2 py-1 rounded-lg text-xs transition-all"
              style={{ background: 'rgba(34,197,94,0.1)', color: '#22c55e', border: '1px solid rgba(34,197,94,0.2)' }}
            >
              <CheckCheck size={11} />Resolve
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function AlertsView({ alerts, onAcknowledge, onResolve }: AlertsViewProps) {
  const [filter, setFilter] = useState<'all' | 'sent' | 'acknowledged' | 'resolved'>('all');
  const [channelFilter, setChannelFilter] = useState<'all' | Alert['alert_type']>('all');

  const filtered = alerts.filter(a => {
    if (filter !== 'all' && a.status !== filter) return false;
    if (channelFilter !== 'all' && a.alert_type !== channelFilter) return false;
    return true;
  });

  const counts = {
    sent: alerts.filter(a => a.status === 'sent').length,
    acknowledged: alerts.filter(a => a.status === 'acknowledged').length,
    resolved: alerts.filter(a => a.status === 'resolved').length,
  };

  return (
    <div className="h-full flex flex-col overflow-hidden p-4 space-y-4">
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: 'Total Alerts', value: alerts.length, color: '#00d4ff' },
          { label: 'Active', value: counts.sent, color: '#f59e0b' },
          { label: 'Acknowledged', value: counts.acknowledged, color: '#00d4ff' },
          { label: 'Resolved', value: counts.resolved, color: '#22c55e' },
        ].map(({ label, value, color }) => (
          <div key={label} className="rounded-xl p-3" style={{ background: '#0a1628', border: '1px solid #1a2e4a' }}>
            <div className="text-xs mb-0.5" style={{ color: '#4a7fa5' }}>{label}</div>
            <div className="text-2xl font-black tabular-nums" style={{ color }}>{value}</div>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-3 flex-wrap">
        <Filter size={14} style={{ color: '#4a7fa5' }} />
        <div className="flex gap-1">
          {(['all', 'sent', 'acknowledged', 'resolved'] as const).map(s => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className="px-2.5 py-1 rounded-lg text-xs capitalize transition-all"
              style={{
                background: filter === s ? 'rgba(0,212,255,0.15)' : '#07122a',
                color: filter === s ? '#00d4ff' : '#4a7fa5',
                border: filter === s ? '1px solid rgba(0,212,255,0.3)' : '1px solid #1a2e4a',
              }}
            >
              {s} {s !== 'all' ? `(${counts[s as keyof typeof counts] ?? alerts.length})` : `(${alerts.length})`}
            </button>
          ))}
        </div>
        <div className="flex gap-1 ml-4">
          {(['all', 'sms', 'email', 'push', 'local_alarm'] as const).map(c => (
            <button
              key={c}
              onClick={() => setChannelFilter(c)}
              className="px-2.5 py-1 rounded-lg text-xs capitalize transition-all"
              style={{
                background: channelFilter === c ? 'rgba(0,255,136,0.1)' : '#07122a',
                color: channelFilter === c ? '#00ff88' : '#4a7fa5',
                border: channelFilter === c ? '1px solid rgba(0,255,136,0.25)' : '1px solid #1a2e4a',
              }}
            >
              {c.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto space-y-2">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <Bell size={32} style={{ color: '#1a2e4a' }} />
            <p className="text-sm" style={{ color: '#334155' }}>No alerts found</p>
          </div>
        ) : (
          filtered.map(alert => (
            <AlertCard key={alert.id} alert={alert} onAcknowledge={onAcknowledge} onResolve={onResolve} />
          ))
        )}
      </div>
    </div>
  );
}
