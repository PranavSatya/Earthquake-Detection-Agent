import { Bell, Sliders, Shield, Wifi, Save } from 'lucide-react';
import { useState } from 'react';

interface ThresholdSliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  color: string;
  onChange: (v: number) => void;
}

function ThresholdSlider({ label, value, min, max, step, unit, color, onChange }: ThresholdSliderProps) {
  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <label className="text-xs font-medium" style={{ color: '#94a3b8' }}>{label}</label>
        <span className="font-mono text-xs font-bold" style={{ color }}>{value.toFixed(step < 1 ? 2 : 0)}{unit}</span>
      </div>
      <input
        type="range" min={min} max={max} step={step} value={value}
        onChange={e => onChange(parseFloat(e.target.value))}
        className="w-full h-1.5 rounded appearance-none cursor-pointer"
        style={{ accentColor: color }}
      />
      <div className="flex justify-between text-xs mt-0.5" style={{ color: '#334155' }}>
        <span>{min}{unit}</span><span>{max}{unit}</span>
      </div>
    </div>
  );
}

function ToggleRow({ label, desc, value, onChange }: { label: string; desc: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <div className="text-xs font-medium" style={{ color: '#94a3b8' }}>{label}</div>
        <div className="text-xs mt-0.5" style={{ color: '#334155' }}>{desc}</div>
      </div>
      <button
        onClick={() => onChange(!value)}
        className="flex-shrink-0 w-10 h-5 rounded-full relative transition-all duration-200"
        style={{ background: value ? '#00d4ff' : '#1a2e4a' }}
      >
        <span
          className="absolute top-0.5 w-4 h-4 rounded-full transition-all duration-200"
          style={{ background: '#fff', left: value ? '22px' : '2px' }}
        />
      </button>
    </div>
  );
}

export function SettingsView() {
  const [saved, setSaved] = useState(false);
  const [thresholds, setThresholds] = useState({
    lowMag: 2.0, moderateMag: 3.5, highMag: 5.0, criticalMag: 6.5,
    samplingRate: 50, bufferSize: 512, filterLow: 1, filterHigh: 20,
  });
  const [channels, setChannels] = useState({
    sms: true, email: true, push: true, localAlarm: false,
  });
  const [features, setFeatures] = useState({
    noiseFilter: true, normalization: true, autoClassify: true, explainability: true,
    edgeInference: true, offlineMode: true,
  });

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="h-full overflow-y-auto p-4 space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="rounded-xl p-4" style={{ background: '#0a1628', border: '1px solid #1a2e4a' }}>
          <div className="flex items-center gap-2 mb-4">
            <Sliders size={14} style={{ color: '#00d4ff' }} />
            <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: '#94a3b8' }}>Alert Thresholds</span>
          </div>
          <div className="space-y-4">
            <ThresholdSlider label="Low Risk Threshold" value={thresholds.lowMag} min={1} max={3} step={0.1} unit=" M" color="#84cc16" onChange={v => setThresholds(p => ({ ...p, lowMag: v }))} />
            <ThresholdSlider label="Moderate Risk Threshold" value={thresholds.moderateMag} min={2} max={5} step={0.1} unit=" M" color="#f59e0b" onChange={v => setThresholds(p => ({ ...p, moderateMag: v }))} />
            <ThresholdSlider label="High Risk Threshold" value={thresholds.highMag} min={4} max={7} step={0.1} unit=" M" color="#ef4444" onChange={v => setThresholds(p => ({ ...p, highMag: v }))} />
            <ThresholdSlider label="Critical Risk Threshold" value={thresholds.criticalMag} min={5} max={9} step={0.1} unit=" M" color="#ff0040" onChange={v => setThresholds(p => ({ ...p, criticalMag: v }))} />
          </div>
        </div>

        <div className="rounded-xl p-4" style={{ background: '#0a1628', border: '1px solid #1a2e4a' }}>
          <div className="flex items-center gap-2 mb-4">
            <Sliders size={14} style={{ color: '#00d4ff' }} />
            <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: '#94a3b8' }}>Signal Processing</span>
          </div>
          <div className="space-y-4">
            <ThresholdSlider label="Sampling Rate" value={thresholds.samplingRate} min={10} max={200} step={10} unit=" Hz" color="#00d4ff" onChange={v => setThresholds(p => ({ ...p, samplingRate: v }))} />
            <ThresholdSlider label="Buffer Size" value={thresholds.bufferSize} min={128} max={2048} step={128} unit=" pts" color="#00d4ff" onChange={v => setThresholds(p => ({ ...p, bufferSize: v }))} />
            <ThresholdSlider label="Filter Low Cutoff" value={thresholds.filterLow} min={0.1} max={5} step={0.1} unit=" Hz" color="#00ff88" onChange={v => setThresholds(p => ({ ...p, filterLow: v }))} />
            <ThresholdSlider label="Filter High Cutoff" value={thresholds.filterHigh} min={5} max={50} step={1} unit=" Hz" color="#00ff88" onChange={v => setThresholds(p => ({ ...p, filterHigh: v }))} />
          </div>
        </div>

        <div className="rounded-xl p-4" style={{ background: '#0a1628', border: '1px solid #1a2e4a' }}>
          <div className="flex items-center gap-2 mb-4">
            <Bell size={14} style={{ color: '#f59e0b' }} />
            <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: '#94a3b8' }}>Alert Channels</span>
          </div>
          <div className="space-y-3">
            <ToggleRow label="SMS Notifications" desc="Send SMS to configured mobile numbers" value={channels.sms} onChange={v => setChannels(p => ({ ...p, sms: v }))} />
            <ToggleRow label="Email Notifications" desc="Send email alerts to registered addresses" value={channels.email} onChange={v => setChannels(p => ({ ...p, email: v }))} />
            <ToggleRow label="Push Notifications" desc="Mobile app push alerts via FCM/APNs" value={channels.push} onChange={v => setChannels(p => ({ ...p, push: v }))} />
            <ToggleRow label="Local Alarm" desc="Trigger physical alarm on edge device" value={channels.localAlarm} onChange={v => setChannels(p => ({ ...p, localAlarm: v }))} />
          </div>
        </div>

        <div className="rounded-xl p-4" style={{ background: '#0a1628', border: '1px solid #1a2e4a' }}>
          <div className="flex items-center gap-2 mb-4">
            <Shield size={14} style={{ color: '#22c55e' }} />
            <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: '#94a3b8' }}>System Features</span>
          </div>
          <div className="space-y-3">
            <ToggleRow label="Noise Filtering" desc="Apply adaptive bandpass filter to raw sensor data" value={features.noiseFilter} onChange={v => setFeatures(p => ({ ...p, noiseFilter: v }))} />
            <ToggleRow label="Signal Normalization" desc="Z-score normalization before feature extraction" value={features.normalization} onChange={v => setFeatures(p => ({ ...p, normalization: v }))} />
            <ToggleRow label="Auto-Classification" desc="Automatically classify all detected events" value={features.autoClassify} onChange={v => setFeatures(p => ({ ...p, autoClassify: v }))} />
            <ToggleRow label="Explainability (XAI)" desc="Compute SHAP and attention weights per event" value={features.explainability} onChange={v => setFeatures(p => ({ ...p, explainability: v }))} />
            <ToggleRow label="Edge Inference" desc="Run ML inference locally on edge device" value={features.edgeInference} onChange={v => setFeatures(p => ({ ...p, edgeInference: v }))} />
            <ToggleRow label="Offline Mode" desc="Queue alerts when network is unavailable" value={features.offlineMode} onChange={v => setFeatures(p => ({ ...p, offlineMode: v }))} />
          </div>
        </div>
      </div>

      <div className="rounded-xl p-4" style={{ background: '#0a1628', border: '1px solid #1a2e4a' }}>
        <div className="flex items-center gap-2 mb-3">
          <Wifi size={14} style={{ color: '#00d4ff' }} />
          <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: '#94a3b8' }}>Device Information</span>
        </div>
        <div className="grid grid-cols-4 gap-3 text-xs">
          {[
            { label: 'Model ID', value: 'SeismoGuard-v2.1' },
            { label: 'Firmware', value: '2.1.4 (stable)' },
            { label: 'ML Engine', value: 'TinyML + TFLite' },
            { label: 'Architecture', value: 'CNN-LSTM-Transformer' },
          ].map(({ label, value }) => (
            <div key={label} className="p-2.5 rounded-lg" style={{ background: '#07122a', border: '1px solid #1a2e4a' }}>
              <div style={{ color: '#334155' }}>{label}</div>
              <div className="font-mono font-semibold mt-0.5" style={{ color: '#64748b' }}>{value}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-end">
        <button
          onClick={handleSave}
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all"
          style={{
            background: saved ? 'rgba(34,197,94,0.15)' : 'rgba(0,212,255,0.15)',
            color: saved ? '#22c55e' : '#00d4ff',
            border: `1px solid ${saved ? 'rgba(34,197,94,0.3)' : 'rgba(0,212,255,0.3)'}`,
          }}
        >
          <Save size={14} />
          {saved ? 'Settings Saved!' : 'Save Settings'}
        </button>
      </div>
    </div>
  );
}
