# IoT Sensor Dashboard - Data Visualization Workshop

A complete end-to-end workshop for building a scalable data visualization dashboard with Docker, PostgreSQL, and React.

## 🎯 Features

- **Real-time Dashboard** - Monitor multiple IoT sensors with live data
- **Advanced Filtering** - Filter by date range, sensor selection, and data types
- **Interactive Charts** - Visualize trends using Recharts (Line, Bar charts)
- **Data Export** - Download filtered data as CSV
- **Scalable Backend** - TypeScript/Express API with PostgreSQL
- **Massive Data Import** - Script to generate and import 10K-100K sensor readings
- **Responsive UI** - Works on desktop and mobile devices

## 🏗️ Architecture

```
┌─────────────────┐
│   React App     │ Port 3000
│   (Frontend)    │
└────────┬────────┘
         │
         │ API Calls
         │
┌────────▼────────────────┐
│  Express.js Server      │ Port 3001
│  TypeScript Backend     │
└────────┬────────────────┘
         │
         │ SQL Queries
         │
┌────────▼────────────────┐
│  PostgreSQL Database    │ Port 5432
│  (Docker Container)     │
└─────────────────────────┘
```

## 📋 Prerequisites

- Docker & Docker Compose
- Node.js 18+ & npm
- 2GB+ available disk space (for sample data)

## 🚀 Quick Start

### 1. Start PostgreSQL Database

```bash
docker compose up -d postgres
# Wait for the database to be ready
docker compose logs postgres
```

### 2. Setup Backend

```bash
cd backend
npm install
```

Create `.env` file:
```bash
copy .env.example .env
```

### 3. Import Sample Data

```bash
cd backend
npm run import-data
```

This generates and imports ~20K IoT sensor readings across 10 sensors with data spanning the last 30 days.

### 4. Start Backend Server

```bash
cd backend
npm run dev
```

Server will run on `http://localhost:3001`

### 5. Setup & Start Frontend

In a new terminal:
```bash
cd frontend
npm install
npm run dev
```

Dashboard will be available at `http://localhost:3000`

## 📊 Database Schema

### Sensors Table
```sql
CREATE TABLE sensors (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  location VARCHAR(100) NOT NULL,
  sensor_type VARCHAR(50) NOT NULL,
  status VARCHAR(20) DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Sensor Readings Table
```sql
CREATE TABLE sensor_readings (
  id BIGSERIAL PRIMARY KEY,
  sensor_id INTEGER NOT NULL REFERENCES sensors(id),
  temperature DECIMAL(5,2),
  humidity DECIMAL(5,2),
  pressure DECIMAL(8,2),
  air_quality INTEGER,
  timestamp TIMESTAMP NOT NULL
);
```

## 🔌 API Endpoints

### Sensors
- `GET /api/sensors` - List all sensors
- `GET /api/sensors/:id` - Get sensor details with latest reading
- `GET /api/sensors/:id/stats` - Get sensor statistics (last 7 days)

### Readings
- `GET /api/readings` - Get readings with filters
  - Query params: `sensorIds[]`, `sensorTypes[]`, `startDate`, `endDate`, `limit`, `offset`
- `GET /api/readings/aggregate` - Get aggregated data for charts
  - Query params: `sensorIds[]`, `startDate`, `endDate`, `groupBy` (minute/hour/day)
- `GET /api/readings/export` - Export filtered data as CSV
  - Query params: `sensorIds[]`, `startDate`, `endDate`

## 📈 Dashboard Components

### Filters Panel
- Select multiple sensors
- Date range picker
- CSV export button

### Key Metrics
- Average/Max/Min temperature
- Average/Max humidity
- Average pressure
- Air quality metrics
- Real-time update capability

### Charts
- **Temperature Trend** - Line chart showing temperature over time
- **Humidity Trend** - Line chart showing humidity patterns
- **Air Quality Trend** - Line chart showing AQ changes

## 🛠️ Development

### Backend
- **Framework**: Express.js with TypeScript
- **Database**: PostgreSQL (pg driver)
- **Port**: 3001

```bash
cd backend
npm run dev         # Development server
npm run build       # Compile TypeScript
npm run import-data # Import sample data
```

### Frontend
- **Framework**: React 18 + TypeScript
- **Build Tool**: Vite
- **Charts**: Recharts
- **Port**: 3000

```bash
cd frontend
npm run dev         # Development server
npm run build       # Production build
npm run preview     # Preview production build
```

## 📦 Scaling the Data

To generate different amounts of data, edit `backend/src/scripts/importData.ts`:

```typescript
const readingsPerSensor = 2000; // Change this value
// 100 = 1K total readings (10 sensors)
// 1000 = 10K total readings
// 10000 = 100K total readings
// 100000 = 1M total readings
```

Then re-run:
```bash
npm run import-data
```

## 🐛 Troubleshooting

### Database connection failed
```bash
# Check if PostgreSQL is running
docker ps | grep postgres

# View logs
docker-compose logs postgres

# Restart database
docker-compose restart postgres
```

### Port already in use
```bash
# Change ports in docker-compose.yml, backend .env, or frontend vite.config.ts
```

### Data import is slow
- Increase batch size in `importData.ts`
- Ensure database has enough resources
- Monitor with: `docker stats iot-dashboard-db`

## 📚 Learning Resources

### Workshop Topics Covered
1. **Docker & Container Setup** - PostgreSQL in Docker
2. **Database Design** - Time-series data modeling
3. **Data Import** - Bulk insert optimization
4. **REST API** - TypeScript Express backend
5. **Data Aggregation** - SQL time-series queries
6. **React Dashboard** - Component structure and state management
7. **Data Visualization** - Recharts library
8. **Filtering & Export** - CSV export functionality

## 🎓 Next Steps

1. **Add Real-Time Updates**: Implement WebSockets for live data
2. **Add Authentication**: User login/signup system
3. **Add More Charts**: Pie charts, heatmaps, scatter plots
4. **Add Notifications**: Alert when thresholds are exceeded
5. **Deploy to Cloud**: AWS, GCP, or Azure deployment
6. **Performance**: Add caching, pagination, and indexing

## 📄 License

MIT License - Feel free to use for learning and projects

## 🤝 Contributing

This is a workshop project. Feel free to modify and enhance it!

---

**Happy Dashboard Building! 📊**
