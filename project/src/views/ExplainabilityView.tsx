import { Brain, Layers, GitBranch, Cpu } from 'lucide-react';
import { AttentionMap } from '../components/explainability/AttentionMap';
import { SHAPChart } from '../components/explainability/SHAPChart';
import { CNNFeatureMap } from '../components/explainability/CNNFeatureMap';
import type { MLResult } from '../hooks/useSeismicSimulation';
import { RISK_COLORS, RISK_LABELS } from '../types';
import type { RiskLevel } from '../types';

interface ExplainabilityViewProps {
  mlResult: MLResult | null;
}

const PIPELINE_STEPS = [
  { icon: Layers, label: 'Preprocessing', desc: 'Bandpass filter (1-20 Hz), normalization, noise removal', color: '#00d4ff' },
  { icon: Cpu, label: 'CNN Encoder', desc: '4 conv layers, feature extraction from raw waveform', color: '#00ff88' },
  { icon: GitBranch, label: 'LSTM Temporal', desc: '2-layer bidirectional LSTM, 128 hidden units', color: '#f59e0b' },
  { icon: Brain, label: 'Tiny Transformer', desc: '4 attention heads, 8 sequence positions, positional encoding', color: '#ef4444' },
];

export function ExplainabilityView({ mlResult }: ExplainabilityViewProps) {
  return (
    <div className="h-full overflow-y-auto p-4 space-y-4">
      <div className="rounded-xl p-4" style={{ background: '#0a1628', border: '1px solid #1a2e4a' }}>
        <div className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: '#94a3b8' }}>Hybrid Model Architecture</div>
        <div className="flex items-stretch gap-2">
          {PIPELINE_STEPS.map(({ icon: Icon, label, desc, color }, i) => (
            <div key={label} className="flex-1 flex flex-col">
              <div className="flex items-start gap-2 p-2.5 rounded-lg h-full" style={{ background: '#07122a', border: `1px solid ${color}30` }}>
                <div className="p-1.5 rounded-lg flex-shrink-0" style={{ background: `${color}15` }}>
                  <Icon size={14} style={{ color }} />
                </div>
                <div>
                  <div className="text-xs font-semibold mb-0.5" style={{ color }}>{label}</div>
                  <div className="text-xs leading-relaxed" style={{ color: '#4a7fa5' }}>{desc}</div>
                </div>
              </div>
              {i < PIPELINE_STEPS.length - 1 && (
                <div className="flex justify-end mt-1 mr-0 pr-0 relative">
                  <span className="text-xs absolute -right-1 top-0" style={{ color: '#334155' }}>→</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {mlResult ? (
        <>
          <div className="rounded-xl p-4" style={{ background: '#0a1628', border: '1px solid #1a2e4a' }}>
            <div className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: '#94a3b8' }}>Current Prediction</div>
            <div className="grid grid-cols-4 gap-3">
              {[
                { label: 'Risk Level', value: RISK_LABELS[mlResult.riskLevel], color: RISK_COLORS[mlResult.riskLevel] },
                { label: 'Confidence', value: `${(mlResult.confidence * 100).toFixed(1)}%`, color: '#00d4ff' },
                { label: 'Magnitude', value: `M ${mlResult.magnitude.toFixed(2)}`, color: '#f59e0b' },
                { label: 'Inference Time', value: '< 20 ms', color: '#00ff88' },
              ].map(({ label, value, color }) => (
                <div key={label} className="p-2.5 rounded-lg" style={{ background: '#07122a', border: '1px solid #1a2e4a' }}>
                  <div className="text-xs mb-0.5" style={{ color: '#334155' }}>{label}</div>
                  <div className="font-mono font-bold text-sm" style={{ color }}>{value}</div>
                </div>
              ))}
            </div>

            <div className="mt-3">
              <div className="text-xs mb-1.5" style={{ color: '#4a7fa5' }}>Probability Distribution</div>
              <div className="flex items-end gap-2 h-16">
                {mlResult.probabilities.map((p, i) => {
                  const color = RISK_COLORS[i as RiskLevel];
                  const isActive = i === mlResult.riskLevel;
                  return (
                    <div key={i} className="flex flex-col items-center gap-1 flex-1">
                      <span className="text-xs font-mono" style={{ color: isActive ? color : '#334155' }}>
                        {(p * 100).toFixed(0)}%
                      </span>
                      <div
                        className="w-full rounded-t transition-all duration-500"
                        style={{
                          height: `${Math.max(4, p * 100)}%`,
                          background: isActive ? color : `${color}40`,
                          boxShadow: isActive ? `0 0 8px ${color}50` : 'none',
                          minHeight: 4,
                        }}
                      />
                    </div>
                  );
                })}
              </div>
              <div className="flex justify-around mt-1">
                {[0,1,2,3,4].map(i => (
                  <span key={i} className="text-xs" style={{ color: '#334155', fontSize: 9 }}>
                    {RISK_LABELS[i as RiskLevel]}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <SHAPChart shapValues={mlResult.shapValues} />
            <AttentionMap weights={mlResult.attentionWeights} />
          </div>

          <CNNFeatureMap features={mlResult.cnnFeatures} lstmState={mlResult.lstmHiddenState} />

          <div className="rounded-xl p-4" style={{ background: '#0a1628', border: '1px solid #1a2e4a' }}>
            <div className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: '#94a3b8' }}>Extracted Signal Features</div>
            <div className="grid grid-cols-3 gap-2">
              {[
                { label: 'Peak Amplitude', value: mlResult.features.peakAmplitude.toFixed(4), unit: 'g' },
                { label: 'RMS Energy', value: mlResult.features.rmsAmplitude.toFixed(4), unit: 'g' },
                { label: 'Dominant Freq', value: mlResult.features.dominantFrequency.toFixed(2), unit: 'Hz' },
                { label: 'Zero-Cross Rate', value: mlResult.features.zcr.toFixed(4), unit: '' },
                { label: 'Spectral Centroid', value: mlResult.features.spectralCentroid.toFixed(4), unit: '' },
                { label: 'Kurtosis', value: mlResult.features.kurtosis.toFixed(3), unit: '' },
                { label: 'STA/LTA Ratio', value: mlResult.features.staDuration.toFixed(3), unit: '' },
                { label: 'P-Wave', value: mlResult.features.pWaveArrival ? 'DETECTED' : 'NONE', unit: '', color: mlResult.features.pWaveArrival ? '#f59e0b' : '#334155' },
                { label: 'S-Wave', value: mlResult.features.sWaveArrival ? 'DETECTED' : 'NONE', unit: '', color: mlResult.features.sWaveArrival ? '#ef4444' : '#334155' },
              ].map(({ label, value, unit, color }) => (
                <div key={label} className="p-2 rounded-lg" style={{ background: '#07122a', border: '1px solid #1a2e4a' }}>
                  <div className="text-xs mb-0.5" style={{ color: '#334155' }}>{label}</div>
                  <div className="font-mono text-xs font-bold" style={{ color: color || '#94a3b8' }}>
                    {value}{unit && <span style={{ color: '#4a7fa5' }}> {unit}</span>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      ) : (
        <div className="flex flex-col items-center justify-center py-16 gap-3">
          <Brain size={40} style={{ color: '#1a2e4a' }} />
          <p className="text-sm" style={{ color: '#334155' }}>Waiting for ML model output...</p>
        </div>
      )}
    </div>
  );
}
