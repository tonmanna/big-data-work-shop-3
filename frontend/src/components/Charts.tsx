import { useEffect, useState } from 'react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { format, parseISO } from 'date-fns';
import './Charts.css';

interface ChartData {
  time_bucket: string;
  sensor_name: string;
  avg_temperature?: number;
  max_temperature?: number;
  min_temperature?: number;
  avg_humidity?: number;
  max_humidity?: number;
  avg_pressure?: number;
  avg_air_quality?: number;
}

interface ChartsProps {
  selectedSensors: number[];
  startDate: string;
  endDate: string;
}

export default function Charts({ selectedSensors, startDate, endDate }: ChartsProps) {
  const [temperatureData, setTemperatureData] = useState<any[]>([]);
  const [humidityData, setHumidityData] = useState<any[]>([]);
  const [airQualityData, setAirQualityData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (selectedSensors.length === 0) {
      setTemperatureData([]);
      setHumidityData([]);
      setAirQualityData([]);
      return;
    }

    const fetchChartData = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        selectedSensors.forEach(id => params.append('sensorIds', id.toString()));
        if (startDate) params.append('startDate', startDate);
        if (endDate) params.append('endDate', endDate);
        params.append('groupBy', 'day');

        const response = await fetch(`/api/readings/aggregate?${params}`);
        const data: ChartData[] = await response.json();

        // Process data for different chart types
        const tempByDate: Record<string, any> = {};
        const humidByDate: Record<string, any> = {};
        const aqByDate: Record<string, any> = {};

        data.forEach(record => {
          const date = format(parseISO(record.time_bucket), 'MMM dd');

          // Temperature chart
          if (!tempByDate[date]) tempByDate[date] = { name: date };
          if (record.avg_temperature !== undefined) {
            tempByDate[date][`${record.sensor_name}`] = parseFloat(
              record.avg_temperature.toFixed(1)
            );
          }

          // Humidity chart
          if (!humidByDate[date]) humidByDate[date] = { name: date };
          if (record.avg_humidity !== undefined) {
            humidByDate[date][`${record.sensor_name}`] = parseFloat(
              record.avg_humidity.toFixed(1)
            );
          }

          // Air Quality chart
          if (!aqByDate[date]) aqByDate[date] = { name: date };
          if (record.avg_air_quality !== undefined) {
            aqByDate[date][`${record.sensor_name}`] = Math.round(
              record.avg_air_quality
            );
          }
        });

        setTemperatureData(Object.values(tempByDate).reverse());
        setHumidityData(Object.values(humidByDate).reverse());
        setAirQualityData(Object.values(aqByDate).reverse());
      } catch (error) {
        console.error('Failed to fetch chart data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchChartData();
  }, [selectedSensors, startDate, endDate]);

  const colors = ['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899'];

  const renderChart = (title: string, data: any[], dataKeys: string[]) => {
    if (data.length === 0) {
      return <div className="chart-empty">No data available</div>;
    }

    return (
      <div className="chart-container">
        <h3>{title}</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} />
            <YAxis />
            <Tooltip />
            <Legend />
            {dataKeys.map((key, idx) => (
              <Line
                key={key}
                type="monotone"
                dataKey={key}
                stroke={colors[idx % colors.length]}
                dot={false}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    );
  };

  if (loading) {
    return <div className="charts"><div className="loading">Loading charts...</div></div>;
  }

  const tempKeys = temperatureData[0]
    ? Object.keys(temperatureData[0]).filter(k => k !== 'name')
    : [];
  const humidKeys = humidityData[0]
    ? Object.keys(humidityData[0]).filter(k => k !== 'name')
    : [];
  const aqKeys = airQualityData[0]
    ? Object.keys(airQualityData[0]).filter(k => k !== 'name')
    : [];

  return (
    <div className="charts">
      <div className="charts-grid">
        {renderChart('Temperature Trend (°C)', temperatureData, tempKeys)}
        {renderChart('Humidity Trend (%)', humidityData, humidKeys)}
        {renderChart('Air Quality Trend', airQualityData, aqKeys)}
      </div>
    </div>
  );
}
