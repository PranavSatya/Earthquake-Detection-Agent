import type { SeismicSample, SeismicFeatures, MLResult, RiskLevel } from '../types';

const FEATURE_NAMES = [
  'Peak Amplitude',
  'RMS Energy',
  'Dominant Freq',
  'Zero Cross Rate',
  'Spectral Centroid',
  'Kurtosis',
  'STA/LTA Ratio',
  'P-wave Energy',
  'S-wave Energy',
  'Envelope Area',
];

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function softmax(logits: number[]): number[] {
  const max = Math.max(...logits);
  const exps = logits.map(l => Math.exp(l - max));
  const sum = exps.reduce((a, b) => a + b, 0);
  return exps.map(e => e / sum);
}

function extractFeatures(buffer: SeismicSample[]): SeismicFeatures {
  if (buffer.length === 0) {
    return {
      peakAmplitude: 0, rmsAmplitude: 0, dominantFrequency: 0, zcr: 0,
      spectralCentroid: 0, kurtosis: 0, staDuration: 0,
      pWaveArrival: false, sWaveArrival: false,
    };
  }

  const magnitudes = buffer.map(s => Math.sqrt(s.x ** 2 + s.y ** 2 + s.z ** 2));
  
  // Only look at the last 30 samples (~3 seconds) for active shaking
  const recentMagnitudes = magnitudes.slice(-30);
  const peak = Math.max(...recentMagnitudes, 0); // fallback 0 if empty
  const rms = Math.sqrt(recentMagnitudes.reduce((a, b) => a + b * b, 0) / Math.max(1, recentMagnitudes.length));
  const mean = recentMagnitudes.reduce((a, b) => a + b, 0) / Math.max(1, recentMagnitudes.length);
  const variance = recentMagnitudes.reduce((a, b) => a + (b - mean) ** 2, 0) / Math.max(1, recentMagnitudes.length);
  const kurtosis = variance > 0 ? recentMagnitudes.reduce((a, b) => a + (b - mean) ** 4, 0) / (recentMagnitudes.length * variance ** 2) : 0;

  let zcr = 0;
  for (let i = 1; i < magnitudes.length; i++) {
    if ((magnitudes[i] - 9.81) * (magnitudes[i - 1] - 9.81) < 0) zcr++;
  }
  zcr /= magnitudes.length;

  const spectralCentroid = buffer.reduce((acc, s, i) => acc + Math.abs(s.x) * i, 0) / (buffer.length * Math.max(0.001, peak));

  const longTerm = magnitudes.slice(-100).reduce((a, b) => a + b, 0) / 100;
  const shortTerm = magnitudes.slice(-10).reduce((a, b) => a + b, 0) / 10;
  const staDuration = longTerm > 0 ? shortTerm / longTerm : 1;

  return {
    peakAmplitude: peak,
    rmsAmplitude: rms,
    dominantFrequency: zcr * 50,
    zcr,
    spectralCentroid: clamp(spectralCentroid, 0, 1),
    kurtosis: clamp(kurtosis, 0, 20),
    staDuration: clamp(staDuration, 0, 10),
    pWaveArrival: peak > 0.15,
    sWaveArrival: peak > 0.4,
  };
}

function generateAttentionWeights(size = 8): number[][] {
  const weights: number[][] = [];
  for (let i = 0; i < size; i++) {
    const row: number[] = [];
    let total = 0;
    for (let j = 0; j < size; j++) {
      const v = Math.exp(-Math.abs(i - j) * 0.5 + Math.random() * 1.5);
      row.push(v);
      total += v;
    }
    weights.push(row.map(v => v / total));
  }
  return weights;
}

function generateCNNFeatures(features: SeismicFeatures): number[][] {
  const base = [
    features.peakAmplitude / 2,
    features.rmsAmplitude / 2,
    features.dominantFrequency / 25,
    features.zcr * 10,
    features.spectralCentroid,
    features.kurtosis / 20,
    features.staDuration / 10,
    features.pWaveArrival ? 1 : 0.1,
  ];
  const maps: number[][] = [];
  for (let i = 0; i < 4; i++) {
    maps.push(base.map(v => clamp(v + (Math.random() - 0.5) * 0.1, 0, 1)));
  }
  return maps;
}

export function processSeismicBuffer(buffer: SeismicSample[], magnitude: number): MLResult {
  const features = extractFeatures(buffer);

  const riskScore = clamp(
    features.peakAmplitude * 1.5 + // Direct zero-centered amplitude distance
    features.rmsAmplitude * 1.0 +
    (features.staDuration > 2.5 ? 0.5 : 0) +
    (features.pWaveArrival ? 0.3 : 0) +
    (features.sWaveArrival ? 0.8 : 0),
    0,
    5
  );

  let riskLevel: RiskLevel;
  if (riskScore < 0.2) riskLevel = 0;
  else if (riskScore < 0.8) riskLevel = 1;
  else if (riskScore < 1.8) riskLevel = 2;
  else if (riskScore < 3.0) riskLevel = 3;
  else riskLevel = 4;

  const baseLogits = [
    riskLevel === 0 ? 3.5 : -1,
    riskLevel === 1 ? 3.5 : -0.5,
    riskLevel === 2 ? 3.5 : -0.5,
    riskLevel === 3 ? 3.5 : -1,
    riskLevel === 4 ? 3.5 : -2,
  ];
  const probabilities = softmax(baseLogits.map(l => l + (Math.random() - 0.5) * 0.5));
  const confidence = probabilities[riskLevel];

  const pga = features.peakAmplitude * 9.81;
  const pgv = pga * 0.15 + Math.random() * 0.05;
  const estMag = magnitude > 0 ? magnitude : Math.log10(features.peakAmplitude * 1000 + 1) * 2;

  const impactBase = [0.8, 0.6, 0.5, 0.35, 0.3, 0.15, 0.4, 0.5, 0.65, 0.3];
  const shapValues = FEATURE_NAMES.map((name, i) => {
    const val = [
      features.peakAmplitude, features.rmsAmplitude, features.dominantFrequency,
      features.zcr * 10, features.spectralCentroid, features.kurtosis / 20,
      features.staDuration / 10, features.pWaveArrival ? 1 : 0,
      features.sWaveArrival ? 1 : 0, features.peakAmplitude * 1.5,
    ][i];
    const impact = impactBase[i] * val * (riskLevel > 2 ? 1.5 : 1) * (Math.random() * 0.3 + 0.85);
    return { feature: name, value: clamp(val, 0, 1), impact: clamp(impact * (riskScore > 1 ? 1 : -0.3), -1, 1) };
  });

  return {
    riskLevel,
    confidence,
    probabilities,
    magnitude: clamp(estMag, 0, 9),
    pga,
    pgv,
    features,
    attentionWeights: generateAttentionWeights(8),
    shapValues,
    cnnFeatures: generateCNNFeatures(features),
    lstmHiddenState: Array.from({ length: 16 }, () => Math.random() * 2 - 1),
  };
}
