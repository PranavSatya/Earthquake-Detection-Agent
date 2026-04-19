export type RiskLevel = 0 | 1 | 2 | 3 | 4;

export const RISK_LABELS: Record<RiskLevel, string> = {
  0: 'Safe',
  1: 'Low',
  2: 'Moderate',
  3: 'High',
  4: 'Critical',
};

export const RISK_COLORS: Record<RiskLevel, string> = {
  0: '#22c55e',
  1: '#84cc16',
  2: '#f59e0b',
  3: '#ef4444',
  4: '#ff0040',
};

export const RISK_BG: Record<RiskLevel, string> = {
  0: 'rgba(34,197,94,0.12)',
  1: 'rgba(132,204,22,0.12)',
  2: 'rgba(245,158,11,0.12)',
  3: 'rgba(239,68,68,0.12)',
  4: 'rgba(255,0,64,0.15)',
};

export interface SeismicSample {
  x: number;
  y: number;
  z: number;
  timestamp: number;
}

export interface SeismicFeatures {
  peakAmplitude: number;
  rmsAmplitude: number;
  dominantFrequency: number;
  zcr: number;
  spectralCentroid: number;
  kurtosis: number;
  staDuration: number;
  pWaveArrival: boolean;
  sWaveArrival: boolean;
}

export interface MLResult {
  riskLevel: RiskLevel;
  confidence: number;
  probabilities: number[];
  magnitude: number;
  pga: number;
  pgv: number;
  features: SeismicFeatures;
  attentionWeights: number[][];
  shapValues: { feature: string; value: number; impact: number }[];
  cnnFeatures: number[][];
  lstmHiddenState: number[];
}

export interface SeismicEvent {
  id: string;
  detected_at: string;
  magnitude: number;
  depth: number;
  risk_level: RiskLevel;
  confidence: number;
  location_name: string;
  peak_amplitude: number;
  duration_seconds: number;
  pga: number;
  pgv: number;
  sensor_station_id: string;
  features: Record<string, number>;
  attention_weights: number[][];
  shap_values: { feature: string; value: number; impact: number }[];
}

export interface Alert {
  id: string;
  created_at: string;
  seismic_event_id: string;
  alert_type: 'sms' | 'email' | 'push' | 'local_alarm';
  risk_level: RiskLevel;
  magnitude: number;
  message: string;
  status: 'sent' | 'acknowledged' | 'resolved';
  acknowledged_at: string | null;
}

export interface SensorStation {
  id: string;
  name: string;
  location: string;
  latitude: number;
  longitude: number;
  device_type: 'raspberry_pi' | 'esp32' | 'arduino';
  status: 'active' | 'warning' | 'inactive';
  battery_level: number;
  last_seen: string;
  firmware_version: string;
}

export type NavView = 'dashboard' | 'alerts' | 'analysis' | 'explainability' | 'settings';

export interface SimulatedEvent {
  active: boolean;
  startTime: number;
  magnitude: number;
  depth: number;
  duration: number;
  stationId: string;
}
