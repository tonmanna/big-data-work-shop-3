import { useState, useEffect } from 'react';
import './App.css';
import Dashboard from './components/Dashboard';
import Filters from './components/Filters';
import Charts from './components/Charts';

function App() {
  const [sensors, setSensors] = useState<any[]>([]);
  const [selectedSensors, setSelectedSensors] = useState<number[]>([]);
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSensors = async () => {
      try {
        const response = await fetch('/api/sensors');
        const data = await response.json();
        setSensors(data);
        if (data.length > 0) {
          setSelectedSensors([data[0].id]);
        }
        setLoading(false);
      } catch (error) {
        console.error('Failed to fetch sensors:', error);
        setLoading(false);
      }
    };

    fetchSensors();

    // Set default date range (last 7 days)
    const end = new Date();
    const start = new Date(end.getTime() - 7 * 24 * 60 * 60 * 1000);
    setEndDate(end.toISOString().split('T')[0]);
    setStartDate(start.toISOString().split('T')[0]);
  }, []);

  const handleSensorChange = (sensorId: number) => {
    setSelectedSensors(prev =>
      prev.includes(sensorId)
        ? prev.filter(id => id !== sensorId)
        : [...prev, sensorId]
    );
  };

  const handleExport = async () => {
    const params = new URLSearchParams();
    if (selectedSensors.length > 0) {
      selectedSensors.forEach(id => params.append('sensorIds', id.toString()));
    }
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);

    window.location.href = `/api/readings/export?${params.toString()}`;
  };

  if (loading) {
    return <div className="app"><div className="loading">Loading...</div></div>;
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>🌡️ IoT Sensor Dashboard</h1>
        <p>Real-time monitoring and visualization of sensor data</p>
      </header>

      <main className="app-main">
        <Filters
          sensors={sensors}
          selectedSensors={selectedSensors}
          onSensorChange={handleSensorChange}
          startDate={startDate}
          endDate={endDate}
          onStartDateChange={setStartDate}
          onEndDateChange={setEndDate}
          onExport={handleExport}
        />

        <Dashboard
          selectedSensors={selectedSensors}
          startDate={startDate}
          endDate={endDate}
        />

        <Charts
          selectedSensors={selectedSensors}
          startDate={startDate}
          endDate={endDate}
        />
      </main>
    </div>
  );
}

export default App;
