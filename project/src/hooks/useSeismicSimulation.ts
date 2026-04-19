import { useState, useEffect, useRef, useCallback } from 'react';
import { SeismicSimulator } from '../lib/seismicSimulator';
import { processSeismicBuffer } from '../lib/mlProcessor';
import type { SeismicSample, MLResult, SimulatedEvent } from '../types';

const BUFFER_SIZE = 512;
const WAVEFORM_POINTS = 300;
const STEP_MS = 20;
const PROCESS_EVERY = 10;

export interface SimulationState {
  waveformX: number[];
  waveformY: number[];
  waveformZ: number[];
  mlResult: MLResult | null;
  currentEvent: SimulatedEvent;
  isRunning: boolean;
  sampleRate: number;
  location: string;
  elapsedMs: number;
}

export function useSeismicSimulation() {
  const simulatorRef = useRef(new SeismicSimulator());
  const bufferRef = useRef<SeismicSample[]>([]);
  const waveXRef = useRef<number[]>(new Array(WAVEFORM_POINTS).fill(0));
  const waveYRef = useRef<number[]>(new Array(WAVEFORM_POINTS).fill(0));
  const waveZRef = useRef<number[]>(new Array(WAVEFORM_POINTS).fill(0));
  const tickRef = useRef(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const [state, setState] = useState<SimulationState>({
    waveformX: waveXRef.current,
    waveformY: waveYRef.current,
    waveformZ: waveZRef.current,
    mlResult: null,
    currentEvent: simulatorRef.current.getEvent(),
    isRunning: false,
    sampleRate: 50,
    location: 'Monitoring...',
    elapsedMs: 0,
  });

  const [mlResult, setMlResult] = useState<MLResult | null>(null);

  const start = useCallback(() => {
    if (intervalRef.current) return;
    intervalRef.current = setInterval(() => {
      const sim = simulatorRef.current;
      const sample = sim.step(STEP_MS);

      bufferRef.current.push(sample);
      if (bufferRef.current.length > BUFFER_SIZE) bufferRef.current.shift();

      waveXRef.current = [...waveXRef.current.slice(1), sample.x];
      waveYRef.current = [...waveYRef.current.slice(1), sample.y];
      waveZRef.current = [...waveZRef.current.slice(1), sample.z];

      tickRef.current++;

      if (tickRef.current % PROCESS_EVERY === 0) {
        const event = sim.getEvent();
        const result = processSeismicBuffer(bufferRef.current, event.active ? event.magnitude : 0);
        setMlResult(result);
        setState(prev => ({
          ...prev,
          waveformX: [...waveXRef.current],
          waveformY: [...waveYRef.current],
          waveformZ: [...waveZRef.current],
          mlResult: result,
          currentEvent: event,
          isRunning: true,
          location: sim.getCurrentLocation(),
          elapsedMs: prev.elapsedMs + STEP_MS * PROCESS_EVERY,
        }));
      }
    }, STEP_MS);
  }, []);

  const stop = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setState(prev => ({ ...prev, isRunning: false }));
  }, []);

  const baselineRef = useRef({ x: 0, y: 0, z: 0, initialized: false });

  const ingestHardwareSample = useCallback((x: number, y: number, z: number) => {
    let rx = parseFloat(x as any) || 0;
    let ry = parseFloat(y as any) || 0;
    let rz = parseFloat(z as any) || 0;

    if (!baselineRef.current.initialized) {
      baselineRef.current = { x: rx, y: ry, z: rz, initialized: true };
    } else {
      // Smoothly track gravity and sensor tilt (Low-pass)
      baselineRef.current.x = baselineRef.current.x * 0.95 + rx * 0.05;
      baselineRef.current.y = baselineRef.current.y * 0.95 + ry * 0.05;
      baselineRef.current.z = baselineRef.current.z * 0.95 + rz * 0.05;
    }

    // High-pass filter: keep only sudden vibrations!
    const sample = { 
      x: rx - baselineRef.current.x, 
      y: ry - baselineRef.current.y, 
      z: rz - baselineRef.current.z, 
      timestamp: Date.now() 
    };
    
    bufferRef.current.push(sample);
    if (bufferRef.current.length > BUFFER_SIZE) bufferRef.current.shift();

    waveXRef.current = [...waveXRef.current.slice(1), sample.x];
    waveYRef.current = [...waveYRef.current.slice(1), sample.y];
    waveZRef.current = [...waveZRef.current.slice(1), sample.z];

    tickRef.current++;

    if (tickRef.current % PROCESS_EVERY === 0) {
      const result = processSeismicBuffer(bufferRef.current, 0); // Risk calculated from live data
      setMlResult(result);
      setState(prev => ({
        ...prev,
        waveformX: [...waveXRef.current],
        waveformY: [...waveYRef.current],
        waveformZ: [...waveZRef.current],
        mlResult: result,
        isRunning: true,
        location: 'Hardware Live Stream',
      }));
    }
  }, []);

  const triggerEvent = useCallback((magnitude: number) => {
    simulatorRef.current.triggerManualEvent(magnitude);
  }, []);

  useEffect(() => {
    // If we want it to start automatically in simulation, we keep this.
    // If we want hardware only, we'd comment this out.
    // start(); 
    return () => stop();
  }, [stop]);

  return { state, mlResult, start, stop, triggerEvent, ingestHardwareSample };
}
