import { useEffect, useState } from 'react';
import './Dashboard.css';

interface Sensor {
  id: number;
  name: string;
  location: string;
}

interface Stats {
  avg_temperature?: number;
  avg_humidity?: number;
  avg_pressure?: number;
  avg_air_quality?: number;
}

interface DashboardProps {
  selectedSensors: number[];
  startDate: string;
  endDate: string;
}

export default function Dashboard({
  selectedSensors,
  startDate,
  endDate,
}: DashboardProps) {
  const [stats, setStats] = useState<Record<number, Stats>>({});
  const [sensors, setSensors] = useState<Sensor[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchSensors = async () => {
      try {
        const response = await fetch('/api/sensors');
        setSensors(await response.json());
      } catch (error) {
        console.error('Failed to fetch sensors:', error);
      }
    };

    fetchSensors();
  }, []);

  useEffect(() => {
    if (selectedSensors.length === 0) {
      setStats({});
      return;
    }

    const fetchStats = async () => {
      setLoading(true);
      try {
        const statsData: Record<number, Stats> = {};

        for (const sensorId of selectedSensors) {
          const params = new URLSearchParams();
          params.append('days', '7');

          const response = await fetch(`/api/sensors/${sensorId}/stats?${params}`);
          const data = await response.json();
          statsData[sensorId] = data;
        }

        setStats(statsData);
      } catch (error) {
        console.error('Failed to fetch statistics:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [selectedSensors]);

  if (loading) {
    return <div className="dashboard"><div className="loading">Loading statistics...</div></div>;
  }

  return (
    <div className="dashboard">
      <h2>Key Metrics (Last 7 Days)</h2>
      <div className="metrics-grid">
        {selectedSensors.map((sensorId) => {
          const sensor = sensors.find(s => s.id === sensorId);
          const stat = stats[sensorId];

          if (!stat) return null;

          return (
            <div key={sensorId} className="metric-card">
              <h3>{sensor?.name}</h3>
              <small className="location">{sensor?.location}</small>

              <div className="metrics">
                {stat.avg_temperature !== undefined && (
                  <div className="metric">
                    <span className="label">🌡️ Avg Temp</span>
                    <span className="value">{stat.avg_temperature.toFixed(1)}°C</span>
                  </div>
                )}
                {stat.avg_humidity !== undefined && (
                  <div className="metric">
                    <span className="label">💧 Avg Humidity</span>
                    <span className="value">{stat.avg_humidity.toFixed(1)}%</span>
                  </div>
                )}
                {stat.avg_pressure !== undefined && (
                  <div className="metric">
                    <span className="label">📊 Avg Pressure</span>
                    <span className="value">{stat.avg_pressure.toFixed(1)} mb</span>
                  </div>
                )}
                {stat.avg_air_quality !== undefined && (
                  <div className="metric">
                    <span className="label">🌬️ Avg AQ</span>
                    <span className="value">{Math.round(stat.avg_air_quality)}</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
