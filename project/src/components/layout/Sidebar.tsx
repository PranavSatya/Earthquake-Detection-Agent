import { Activity, Bell, BarChart2, Cpu, Settings, Radio, Zap } from 'lucide-react';
import type { NavView } from '../../types';

interface SidebarProps {
  activeView: NavView;
  onNavigate: (view: NavView) => void;
  activeAlertCount: number;
}

const NAV_ITEMS: { view: NavView; label: string; icon: React.ComponentType<{ size?: number; className?: string }> }[] = [
  { view: 'dashboard', label: 'Dashboard', icon: Activity },
  { view: 'alerts', label: 'Alerts', icon: Bell },
  { view: 'analysis', label: 'Analysis', icon: BarChart2 },
  { view: 'explainability', label: 'AI Explain', icon: Cpu },
  { view: 'settings', label: 'Settings', icon: Settings },
];

export function Sidebar({ activeView, onNavigate, activeAlertCount }: SidebarProps) {
  return (
    <aside className="w-64 flex-shrink-0 flex flex-col" style={{ background: '#070d1f', borderRight: '1px solid #1a2e4a' }}>
      <div className="px-5 py-5 flex items-center gap-3" style={{ borderBottom: '1px solid #1a2e4a' }}>
        <div className="relative flex items-center justify-center w-9 h-9 rounded-lg" style={{ background: 'rgba(0,212,255,0.1)', border: '1px solid rgba(0,212,255,0.3)' }}>
          <Zap size={18} style={{ color: '#00d4ff' }} />
          <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full animate-pulse" style={{ background: '#00ff88' }} />
        </div>
        <div>
          <div className="text-sm font-bold tracking-wide" style={{ color: '#e2e8f0' }}>SeismoGuard</div>
          <div className="text-xs" style={{ color: '#4a7fa5' }}>Edge-IoT Detection</div>
        </div>
      </div>

      <div className="px-3 py-3 flex items-center gap-2 mx-3 mt-4 rounded-lg" style={{ background: 'rgba(0,255,136,0.07)', border: '1px solid rgba(0,255,136,0.2)' }}>
        <Radio size={12} className="animate-pulse" style={{ color: '#00ff88' }} />
        <span className="text-xs font-medium" style={{ color: '#00ff88' }}>LIVE MONITORING</span>
      </div>

      <nav className="flex-1 px-3 mt-4 space-y-1">
        {NAV_ITEMS.map(({ view, label, icon: Icon }) => {
          const isActive = activeView === view;
          return (
            <button
              key={view}
              onClick={() => onNavigate(view)}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 relative"
              style={{
                background: isActive ? 'rgba(0,212,255,0.1)' : 'transparent',
                color: isActive ? '#00d4ff' : '#64748b',
                border: isActive ? '1px solid rgba(0,212,255,0.25)' : '1px solid transparent',
              }}
            >
              <Icon size={16} />
              <span>{label}</span>
              {view === 'alerts' && activeAlertCount > 0 && (
                <span className="ml-auto min-w-5 h-5 flex items-center justify-center rounded-full text-xs font-bold px-1" style={{ background: '#ef4444', color: '#fff' }}>
                  {activeAlertCount > 99 ? '99+' : activeAlertCount}
                </span>
              )}
              {isActive && <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-4 rounded-r" style={{ background: '#00d4ff' }} />}
            </button>
          );
        })}
      </nav>

      <div className="mx-3 mb-4 p-3 rounded-lg" style={{ background: 'rgba(10,22,40,0.8)', border: '1px solid #1a2e4a' }}>
        <div className="flex items-center gap-2 mb-2">
          <Cpu size={12} style={{ color: '#4a7fa5' }} />
          <span className="text-xs" style={{ color: '#4a7fa5' }}>Edge AI Engine</span>
        </div>
        <div className="space-y-1.5">
          {[
            { label: 'CNN', val: 85 },
            { label: 'LSTM', val: 72 },
            { label: 'Transformer', val: 91 },
          ].map(({ label, val }) => (
            <div key={label} className="flex items-center gap-2">
              <span className="text-xs w-20" style={{ color: '#64748b' }}>{label}</span>
              <div className="flex-1 h-1 rounded-full" style={{ background: '#1a2e4a' }}>
                <div className="h-full rounded-full transition-all" style={{ width: `${val}%`, background: 'linear-gradient(90deg, #00d4ff, #0099ff)' }} />
              </div>
              <span className="text-xs w-7 text-right" style={{ color: '#4a7fa5' }}>{val}%</span>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
}
