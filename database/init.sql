-- IoT Sensors Table
CREATE TABLE sensors (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  location VARCHAR(100) NOT NULL,
  sensor_type VARCHAR(50) NOT NULL,
  status VARCHAR(20) DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Sensor Readings Table
CREATE TABLE sensor_readings (
  id BIGSERIAL PRIMARY KEY,
  sensor_id INTEGER NOT NULL REFERENCES sensors(id) ON DELETE CASCADE,
  temperature DECIMAL(5,2),
  humidity DECIMAL(5,2),
  pressure DECIMAL(8,2),
  air_quality INTEGER,
  timestamp TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_timestamp (timestamp),
  INDEX idx_sensor_id (sensor_id),
  INDEX idx_sensor_timestamp (sensor_id, timestamp)
);

-- Sample Sensors
INSERT INTO sensors (name, location, sensor_type, status) VALUES
  ('Sensor A1', 'Building A - Floor 1', 'Temperature & Humidity', 'active'),
  ('Sensor A2', 'Building A - Floor 2', 'Temperature & Humidity', 'active'),
  ('Sensor B1', 'Building B - Lobby', 'Air Quality', 'active'),
  ('Sensor B2', 'Building B - Server Room', 'Temperature & Pressure', 'active'),
  ('Sensor C1', 'Warehouse - Zone 1', 'Temperature & Humidity', 'inactive'),
  ('Sensor C2', 'Warehouse - Zone 2', 'Air Quality', 'active'),
  ('Sensor D1', 'Lab A', 'Temperature & Pressure', 'active'),
  ('Sensor D2', 'Lab B', 'Temperature & Humidity', 'active'),
  ('Sensor D3', 'Lab C', 'Air Quality', 'active'),
  ('Sensor E1', 'Storage Room', 'Temperature & Humidity', 'active');

CREATE INDEX idx_readings_timestamp ON sensor_readings(timestamp);
CREATE INDEX idx_readings_sensor_id ON sensor_readings(sensor_id);
CREATE INDEX idx_readings_created ON sensor_readings(timestamp DESC);
