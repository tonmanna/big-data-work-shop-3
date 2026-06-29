import './Filters.css';

interface FiltersProps {
  sensors: any[];
  selectedSensors: number[];
  onSensorChange: (sensorId: number) => void;
  startDate: string;
  endDate: string;
  onStartDateChange: (date: string) => void;
  onEndDateChange: (date: string) => void;
  onExport: () => void;
}

export default function Filters({
  sensors,
  selectedSensors,
  onSensorChange,
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
  onExport,
}: FiltersProps) {
  return (
    <div className="filters-container">
      <div className="filters-card">
        <h2>Filter Data</h2>

        <div className="filter-section">
          <h3>Sensors</h3>
          <div className="sensor-list">
            {sensors.map(sensor => (
              <label key={sensor.id} className="sensor-checkbox">
                <input
                  type="checkbox"
                  checked={selectedSensors.includes(sensor.id)}
                  onChange={() => onSensorChange(sensor.id)}
                />
                <span>{sensor.name}</span>
                <small>{sensor.location}</small>
              </label>
            ))}
          </div>
        </div>

        <div className="filter-section">
          <h3>Date Range</h3>
          <div className="date-inputs">
            <div className="date-group">
              <label>Start Date</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => onStartDateChange(e.target.value)}
              />
            </div>
            <div className="date-group">
              <label>End Date</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => onEndDateChange(e.target.value)}
              />
            </div>
          </div>
        </div>

        <button className="export-btn" onClick={onExport}>
          📥 Export to CSV
        </button>
      </div>
    </div>
  );
}
