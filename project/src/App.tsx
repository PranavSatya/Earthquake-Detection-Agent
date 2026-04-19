import { useEffect, useRef, useState } from 'react';
import { Sidebar } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import { Dashboard } from './views/Dashboard';
import { AlertsView } from './views/AlertsView';
import { AnalysisView } from './views/AnalysisView';
import { ExplainabilityView } from './views/ExplainabilityView';
import { SettingsView } from './views/SettingsView';
import { useSeismicSimulation } from './hooks/useSeismicSimulation';
import { useDatabase } from './hooks/useDatabase';
import { useLocalHardware } from './hooks/useLocalHardware';
import type { NavView, RiskLevel } from './types';
import { RISK_LABELS } from './types';

const ALERT_TYPES: Array<'sms' | 'email' | 'push' | 'local_alarm'> = ['sms', 'email', 'push', 'local_alarm'];
const ALERT_MIN_RISK: RiskLevel = 2;
const ALERT_COOLDOWN_MS = 15000;

function buildAlertMessage(risk: RiskLevel, magnitude: number, location: string, confidence: number): string {
  const pct = (confidence * 100).toFixed(0);
  if (risk >= 4) return `CRITICAL EARTHQUAKE ALERT: M${magnitude.toFixed(1)} seismic event detected near ${location}. Confidence: ${pct}%. TAKE IMMEDIATE ACTION.`;
  if (risk === 3) return `HIGH RISK ALERT: M${magnitude.toFixed(1)} earthquake detected near ${location}. Confidence: ${pct}%. Prepare for strong shaking.`;
  return `MODERATE SEISMIC ALERT: M${magnitude.toFixed(1)} tremor detected near ${location}. Confidence: ${pct}%. Monitor situation. ${RISK_LABELS[risk]}`;
}

export default function App() {
  const [activeView, setActiveView] = useState<NavView>('dashboard');
  const { state: simState, mlResult, start, stop, triggerEvent, ingestHardwareSample } = useSeismicSimulation();
  
  const handleHardwareReading = (x: number, y: number, z: number) => {
    ingestHardwareSample(x, y, z);
  };

  const { events, alerts, stations, saveEvent, saveAlert, acknowledgeAlert, resolveAlert } = useDatabase();
  const { ipAddress, setIpAddress, isConnected } = useLocalHardware(handleHardwareReading);

  const lastAlertTimeRef = useRef<number>(0);
  const lastSavedRiskRef = useRef<RiskLevel>(0);

  useEffect(() => {
    if (!mlResult) return;
    const risk = mlResult.riskLevel;
    if (risk < ALERT_MIN_RISK) {
      lastSavedRiskRef.current = 0;
      return;
    }

    const now = Date.now();
    if (risk === lastSavedRiskRef.current) return;
    if (now - lastAlertTimeRef.current < ALERT_COOLDOWN_MS) return;

    lastSavedRiskRef.current = risk;
    lastAlertTimeRef.current = now;

    const stationId = simState.currentEvent?.stationId ?? 'STATION-01';
    const location = simState.location;

    (async () => {
      const event = await saveEvent(risk, mlResult, stationId, location);
      if (!event) return;

      const message = buildAlertMessage(risk, mlResult.magnitude, location, mlResult.confidence);
      for (const alertType of ALERT_TYPES) {
        await saveAlert(event.id, risk, mlResult.magnitude, alertType, message);
      }
    })();
  }, [mlResult, simState.currentEvent, simState.location, saveEvent, saveAlert]);

  const activeAlertCount = alerts.filter(a => a.status === 'sent').length;
  const currentRisk = mlResult?.riskLevel ?? 0;

  return (
    <div
      className="flex h-screen overflow-hidden"
      style={{ background: '#050a15', color: '#e2e8f0', fontFamily: '"Inter", -apple-system, sans-serif' }}
    >
      <Sidebar
        activeView={activeView}
        onNavigate={setActiveView}
        activeAlertCount={activeAlertCount}
      />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header
          currentRisk={currentRisk}
          magnitude={mlResult?.magnitude ?? 0}
          confidence={mlResult?.confidence ?? 0}
          isRunning={simState.isRunning}
          location={simState.location}
          activeAlerts={activeAlertCount}
        />

        <main className="flex-1 overflow-hidden">
          {activeView === 'dashboard' && (
            <Dashboard
              simState={simState}
              mlResult={mlResult}
              stations={stations}
              recentEvents={events}
              onTriggerEvent={triggerEvent}
              onStart={start}
              onStop={stop}
              ipAddress={ipAddress}
              setIpAddress={setIpAddress}
              isConnected={isConnected}
            />
          )}
          {activeView === 'alerts' && (
            <AlertsView
              alerts={alerts}
              onAcknowledge={acknowledgeAlert}
              onResolve={resolveAlert}
            />
          )}
          {activeView === 'analysis' && (
            <AnalysisView events={events} />
          )}
          {activeView === 'explainability' && (
            <ExplainabilityView mlResult={mlResult} />
          )}
          {activeView === 'settings' && (
            <SettingsView />
          )}
        </main>
      </div>
    </div>
  );
}
