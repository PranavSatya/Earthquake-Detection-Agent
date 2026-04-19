import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import type { SeismicEvent, Alert, SensorStation, RiskLevel, MLResult } from '../types';

export function useDatabase(onReading?: (payload: any) => void) {
  const [events, setEvents] = useState<SeismicEvent[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [stations, setStations] = useState<SensorStation[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    setLoading(true);
    const [eventsRes, alertsRes, stationsRes] = await Promise.all([
      supabase.from('seismic_events').select('*').order('detected_at', { ascending: false }).limit(50),
      supabase.from('alerts').select('*').order('created_at', { ascending: false }).limit(100),
      supabase.from('sensor_stations').select('*').order('id'),
    ]);
    if (eventsRes.data) setEvents(eventsRes.data as SeismicEvent[]);
    if (alertsRes.data) setAlerts(alertsRes.data as Alert[]);
    if (stationsRes.data) setStations(stationsRes.data as SensorStation[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadData();
    // Database realtime removed. We will use direct ESP32 connections.
  }, [loadData]);

  const saveEvent = useCallback(async (
    riskLevel: RiskLevel,
    mlResult: MLResult,
    stationId: string,
    locationName: string,
  ): Promise<SeismicEvent | null> => {
    const ev: SeismicEvent = {
      id: crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(),
      detected_at: new Date().toISOString(),
      magnitude: parseFloat(mlResult.magnitude.toFixed(2)),
      depth: parseFloat((10 + Math.random() * 40).toFixed(1)),
      risk_level: riskLevel,
      confidence: parseFloat(mlResult.confidence.toFixed(4)),
      location_name: locationName,
      peak_amplitude: parseFloat(mlResult.features.peakAmplitude.toFixed(4)),
      duration_seconds: parseFloat((5 + mlResult.magnitude * 4).toFixed(1)),
      pga: parseFloat(mlResult.pga.toFixed(4)),
      pgv: parseFloat(mlResult.pgv.toFixed(4)),
      sensor_station_id: stationId,
      features: {
        peakAmplitude: mlResult.features.peakAmplitude,
        rmsAmplitude: mlResult.features.rmsAmplitude,
        dominantFrequency: mlResult.features.dominantFrequency,
        kurtosis: mlResult.features.kurtosis,
        staDuration: mlResult.features.staDuration,
      },
      attention_weights: mlResult.attentionWeights,
      shap_values: mlResult.shapValues,
    };
    
    setEvents(prev => [ev, ...prev].slice(0, 50));
    return ev;
  }, []);

  const saveAlert = useCallback(async (
    eventId: string,
    riskLevel: RiskLevel,
    magnitude: number,
    alertType: Alert['alert_type'],
    message: string,
  ) => {
    const alert: Alert = {
      id: crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(),
      created_at: new Date().toISOString(),
      seismic_event_id: eventId,
      alert_type: alertType,
      risk_level: riskLevel,
      magnitude,
      message,
      status: 'sent',
    };
    setAlerts(prev => [alert, ...prev].slice(0, 100));
  }, []);

  const acknowledgeAlert = useCallback(async (alertId: string) => {
    await supabase.from('alerts').update({ status: 'acknowledged', acknowledged_at: new Date().toISOString() }).eq('id', alertId);
    setAlerts(prev => prev.map(a => a.id === alertId ? { ...a, status: 'acknowledged', acknowledged_at: new Date().toISOString() } : a));
  }, []);

  const resolveAlert = useCallback(async (alertId: string) => {
    await supabase.from('alerts').update({ status: 'resolved' }).eq('id', alertId);
    setAlerts(prev => prev.map(a => a.id === alertId ? { ...a, status: 'resolved' } : a));
  }, []);

  const updateStationHeartbeat = useCallback(async (stationId: string, battery: number) => {
    await supabase.from('sensor_stations').update({ last_seen: new Date().toISOString(), battery_level: battery }).eq('id', stationId);
    setStations(prev => prev.map(s => s.id === stationId ? { ...s, last_seen: new Date().toISOString(), battery_level: battery } : s));
  }, []);

  return { events, alerts, stations, loading, saveEvent, saveAlert, acknowledgeAlert, resolveAlert, updateStationHeartbeat, reload: loadData };
}
