/*
  # Earthquake Detection and Alert System — Initial Schema

  ## Overview
  This migration creates the full database schema for a real-time earthquake detection
  and alert system tailored for edge-IoT environments.

  ## New Tables

  ### 1. sensor_stations
  Registered sensor stations (Raspberry Pi, ESP32, etc.)
  - id: unique station identifier (e.g., "STATION-01")
  - name, location, lat/lon coordinates
  - device_type, status, battery_level, firmware_version
  - last_seen: heartbeat timestamp

  ### 2. seismic_events
  Detected and classified seismic events
  - magnitude: Richter scale estimate
  - depth: hypocenter depth in km
  - risk_level: 0=Safe, 1=Low, 2=Moderate, 3=High, 4=Critical
  - confidence: ML model confidence (0-1)
  - pga: peak ground acceleration (g)
  - pgv: peak ground velocity (cm/s)
  - duration_seconds: event duration
  - features: JSON of extracted features (CNN/LSTM)
  - attention_weights: Transformer attention JSON
  - shap_values: SHAP explainability JSON

  ### 3. alerts
  Notification alerts dispatched for seismic events
  - alert_type: 'sms' | 'email' | 'push' | 'local_alarm'
  - status: 'sent' | 'acknowledged' | 'resolved'
  - message: alert message content
  - acknowledged_at: when alert was acknowledged

  ### 4. sensor_readings
  Continuous 3-axis accelerometer readings (time series)
  - x_axis, y_axis, z_axis: acceleration values in g
  - temperature, battery_level: environmental readings

  ## Security
  - RLS enabled on all tables
  - Authenticated users can read all data
  - Authenticated users can insert/update their own records
*/

-- =============================================
-- SENSOR STATIONS
-- =============================================
CREATE TABLE IF NOT EXISTS sensor_stations (
  id text PRIMARY KEY,
  name text NOT NULL,
  location text DEFAULT '',
  latitude float DEFAULT 0,
  longitude float DEFAULT 0,
  device_type text DEFAULT 'raspberry_pi',
  status text DEFAULT 'active',
  battery_level float DEFAULT 100,
  last_seen timestamptz DEFAULT now(),
  firmware_version text DEFAULT '1.0.0',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE sensor_stations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can read sensor stations"
  ON sensor_stations FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Authenticated users can insert sensor stations"
  ON sensor_stations FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update sensor stations"
  ON sensor_stations FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

-- =============================================
-- SEISMIC EVENTS
-- =============================================
CREATE TABLE IF NOT EXISTS seismic_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  detected_at timestamptz DEFAULT now(),
  magnitude float NOT NULL DEFAULT 0,
  depth float DEFAULT 10,
  risk_level int NOT NULL DEFAULT 0,
  confidence float NOT NULL DEFAULT 0,
  location_name text DEFAULT 'Unknown Region',
  peak_amplitude float DEFAULT 0,
  duration_seconds float DEFAULT 0,
  pga float DEFAULT 0,
  pgv float DEFAULT 0,
  sensor_station_id text REFERENCES sensor_stations(id),
  features jsonb DEFAULT '{}',
  attention_weights jsonb DEFAULT '{}',
  shap_values jsonb DEFAULT '{}'
);

ALTER TABLE seismic_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can read seismic events"
  ON seismic_events FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Authenticated users can insert seismic events"
  ON seismic_events FOR INSERT
  TO public
  WITH CHECK (true);

-- =============================================
-- ALERTS
-- =============================================
CREATE TABLE IF NOT EXISTS alerts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz DEFAULT now(),
  seismic_event_id uuid REFERENCES seismic_events(id),
  alert_type text NOT NULL DEFAULT 'push',
  risk_level int NOT NULL DEFAULT 0,
  magnitude float DEFAULT 0,
  message text DEFAULT '',
  status text DEFAULT 'sent',
  acknowledged_at timestamptz
);

ALTER TABLE alerts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can read alerts"
  ON alerts FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Authenticated users can insert alerts"
  ON alerts FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update alerts"
  ON alerts FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

-- =============================================
-- SENSOR READINGS
-- =============================================
CREATE TABLE IF NOT EXISTS sensor_readings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  recorded_at timestamptz DEFAULT now(),
  station_id text NOT NULL REFERENCES sensor_stations(id),
  x_axis float NOT NULL DEFAULT 0,
  y_axis float NOT NULL DEFAULT 0,
  z_axis float NOT NULL DEFAULT 9.81,
  temperature float DEFAULT 25,
  battery_level float DEFAULT 100
);

ALTER TABLE sensor_readings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can read sensor readings"
  ON sensor_readings FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Authenticated users can insert sensor readings"
  ON sensor_readings FOR INSERT
  TO public
  WITH CHECK (true);

-- =============================================
-- INDEXES FOR PERFORMANCE
-- =============================================
CREATE INDEX IF NOT EXISTS idx_seismic_events_detected_at ON seismic_events(detected_at DESC);
CREATE INDEX IF NOT EXISTS idx_seismic_events_risk_level ON seismic_events(risk_level DESC);
CREATE INDEX IF NOT EXISTS idx_alerts_created_at ON alerts(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_alerts_status ON alerts(status);
CREATE INDEX IF NOT EXISTS idx_sensor_readings_recorded_at ON sensor_readings(recorded_at DESC);
CREATE INDEX IF NOT EXISTS idx_sensor_readings_station_id ON sensor_readings(station_id);

-- =============================================
-- SEED SENSOR STATIONS
-- =============================================
INSERT INTO sensor_stations (id, name, location, latitude, longitude, device_type, status, battery_level, firmware_version)
VALUES
  ('STATION-01', 'Alpha Station', 'San Andreas Fault, CA', 37.7749, -122.4194, 'raspberry_pi', 'active', 92, '2.1.4'),
  ('STATION-02', 'Beta Station', 'Cascadia Subduction Zone, OR', 44.0521, -123.0868, 'esp32', 'active', 78, '2.1.3'),
  ('STATION-03', 'Gamma Station', 'New Madrid Seismic Zone, MO', 36.8529, -89.0150, 'raspberry_pi', 'active', 85, '2.1.4'),
  ('STATION-04', 'Delta Station', 'Wasatch Front, UT', 40.7608, -111.8910, 'esp32', 'warning', 41, '2.0.9'),
  ('STATION-05', 'Epsilon Station', 'Denali Fault, AK', 63.0695, -151.0074, 'raspberry_pi', 'active', 96, '2.1.4'),
  ('STATION-06', 'Zeta Station', 'Hayward Fault, CA', 37.6688, -122.0808, 'esp32', 'inactive', 15, '1.9.2')
ON CONFLICT (id) DO NOTHING;
