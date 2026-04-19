import type { SeismicSample, SimulatedEvent } from '../types';

const STATION_IDS = ['STATION-01', 'STATION-02', 'STATION-03', 'STATION-04', 'STATION-05'];
const LOCATIONS = [
  'San Andreas Fault, CA',
  'Cascadia Subduction Zone, OR',
  'New Madrid Seismic Zone, MO',
  'Wasatch Front, UT',
  'Denali Fault, AK',
];

function gaussianNoise(amplitude = 0.01): number {
  let u = 0, v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v) * amplitude;
}

export class SeismicSimulator {
  private time = 0;
  private event: SimulatedEvent = {
    active: false,
    startTime: 0,
    magnitude: 0,
    depth: 10,
    duration: 30,
    stationId: 'STATION-01',
  };
  private nextEventIn = this.randomInterval();
  private elapsedSinceEvent = 0;
  private currentLocationIndex = 0;

  private randomInterval(): number {
    return 8000 + Math.random() * 12000;
  }

  getEvent(): SimulatedEvent {
    return { ...this.event };
  }

  getCurrentLocation(): string {
    return LOCATIONS[this.currentLocationIndex % LOCATIONS.length];
  }

  triggerManualEvent(magnitude: number): void {
    if (!this.event.active) {
      this.currentLocationIndex = (this.currentLocationIndex + 1) % LOCATIONS.length;
      const idx = Math.floor(Math.random() * STATION_IDS.length);
      this.event = {
        active: true,
        startTime: this.time,
        magnitude,
        depth: 5 + Math.random() * 35,
        duration: 10 + magnitude * 8,
        stationId: STATION_IDS[idx],
      };
      this.elapsedSinceEvent = 0;
    }
  }

  step(dt: number): SeismicSample {
    this.time += dt;
    this.elapsedSinceEvent += dt;

    if (!this.event.active && this.elapsedSinceEvent > this.nextEventIn) {
      const mag = 1.5 + Math.random() * 5.5;
      const idx = Math.floor(Math.random() * STATION_IDS.length);
      this.currentLocationIndex = (this.currentLocationIndex + 1) % LOCATIONS.length;
      this.event = {
        active: true,
        startTime: this.time,
        magnitude: mag,
        depth: 5 + Math.random() * 55,
        duration: 8 + mag * 6,
        stationId: STATION_IDS[idx],
      };
      this.elapsedSinceEvent = 0;
      this.nextEventIn = this.randomInterval();
    }

    let x = gaussianNoise(0.008);
    let y = gaussianNoise(0.008);
    let z = gaussianNoise(0.008);

    if (this.event.active) {
      const elapsed = (this.time - this.event.startTime) / 1000;
      const mag = this.event.magnitude;
      const ampScale = Math.pow(10, (mag - 1) * 0.5) * 0.015;

      const pWaveStart = 0;
      const sWaveStart = elapsed > 1.5 ? elapsed - 1.5 : -1;

      if (elapsed > pWaveStart && elapsed < pWaveStart + this.event.duration * 0.6) {
        const env = Math.exp(-elapsed * 0.3) * ampScale * 0.6;
        x += Math.sin(2 * Math.PI * 8 * elapsed) * env + gaussianNoise(env * 0.3);
        y += Math.sin(2 * Math.PI * 8 * elapsed + 0.5) * env * 0.7 + gaussianNoise(env * 0.3);
        z += Math.sin(2 * Math.PI * 10 * elapsed + 1.2) * env * 0.4 + gaussianNoise(env * 0.2);
      }

      if (sWaveStart > 0 && elapsed < this.event.duration) {
        const sElapsed = elapsed - 1.5;
        const env = Math.exp(-sElapsed * 0.15) * ampScale * 1.4;
        x += Math.sin(2 * Math.PI * 4 * sElapsed + 0.8) * env + gaussianNoise(env * 0.4);
        y += Math.sin(2 * Math.PI * 3.5 * sElapsed + 0.3) * env * 1.3 + gaussianNoise(env * 0.4);
        z += Math.sin(2 * Math.PI * 2.5 * sElapsed + 2.1) * env * 0.9 + gaussianNoise(env * 0.3);
      }

      if (elapsed > this.event.duration) {
        this.event = { ...this.event, active: false };
      }
    }

    return { x, y, z, timestamp: Date.now() };
  }
}
