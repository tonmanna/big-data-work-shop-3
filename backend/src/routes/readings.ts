import { Router, Request, Response } from 'express';
import pool from '../config/database';

const router = Router();

interface QueryFilters {
  sensorIds?: number[];
  sensorTypes?: string[];
  startDate?: string;
  endDate?: string;
  limit?: number;
  offset?: number;
}

// Parse query filters
function parseFilters(query: any): QueryFilters {
  const filters: QueryFilters = {
    limit: Math.min(parseInt(query.limit) || 100, 1000),
    offset: parseInt(query.offset) || 0,
  };

  if (query.sensorIds) {
    filters.sensorIds = Array.isArray(query.sensorIds)
      ? query.sensorIds.map(Number)
      : [Number(query.sensorIds)];
  }

  if (query.sensorTypes) {
    filters.sensorTypes = Array.isArray(query.sensorTypes)
      ? query.sensorTypes
      : [query.sensorTypes];
  }

  if (query.startDate) {
    filters.startDate = query.startDate;
  }

  if (query.endDate) {
    filters.endDate = query.endDate;
  }

  return filters;
}

// Get readings with filters
router.get('/', async (req: Request, res: Response) => {
  try {
    const filters = parseFilters(req.query);
    let query = `
      SELECT
        sr.id,
        sr.sensor_id,
        sr.temperature,
        sr.humidity,
        sr.pressure,
        sr.air_quality,
        sr.timestamp,
        s.name as sensor_name,
        s.location as sensor_location,
        s.sensor_type
      FROM sensor_readings sr
      JOIN sensors s ON sr.sensor_id = s.id
      WHERE 1=1
    `;
    const params: any[] = [];
    let paramIndex = 1;

    if (filters.sensorIds && filters.sensorIds.length > 0) {
      query += ` AND sr.sensor_id = ANY($${paramIndex}::int[])`;
      params.push(filters.sensorIds);
      paramIndex++;
    }

    if (filters.sensorTypes && filters.sensorTypes.length > 0) {
      query += ` AND s.sensor_type = ANY($${paramIndex}::text[])`;
      params.push(filters.sensorTypes);
      paramIndex++;
    }

    if (filters.startDate) {
      query += ` AND sr.timestamp >= $${paramIndex}::timestamp`;
      params.push(filters.startDate);
      paramIndex++;
    }

    if (filters.endDate) {
      query += ` AND sr.timestamp <= $${paramIndex}::timestamp`;
      params.push(filters.endDate);
      paramIndex++;
    }

    query += ` ORDER BY sr.timestamp DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
    params.push(filters.limit, filters.offset);

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching readings:', error);
    res.status(500).json({ error: 'Failed to fetch readings' });
  }
});

// Get aggregated data for charts
router.get('/aggregate', async (req: Request, res: Response) => {
  try {
    const filters = parseFilters(req.query);
    const { groupBy = 'hour' } = req.query;

    let intervalFormat = 'YYYY-MM-DD HH24:00';
    let interval = '1 hour';

    if (groupBy === 'day') {
      intervalFormat = 'YYYY-MM-DD';
      interval = '1 day';
    } else if (groupBy === 'minute') {
      intervalFormat = 'YYYY-MM-DD HH24:MI';
      interval = '1 minute';
    }

    let query = `
      SELECT
        DATE_TRUNC('${interval.split(' ')[1].toLowerCase()}', sr.timestamp) as time_bucket,
        s.name as sensor_name,
        s.sensor_type,
        AVG(sr.temperature)::float as avg_temperature,
        MAX(sr.temperature)::float as max_temperature,
        MIN(sr.temperature)::float as min_temperature,
        AVG(sr.humidity)::float as avg_humidity,
        MAX(sr.humidity)::float as max_humidity,
        AVG(sr.pressure)::float as avg_pressure,
        AVG(sr.air_quality::float) as avg_air_quality,
        COUNT(*)::int as reading_count
      FROM sensor_readings sr
      JOIN sensors s ON sr.sensor_id = s.id
      WHERE 1=1
    `;
    const params: any[] = [];
    let paramIndex = 1;

    if (filters.sensorIds && filters.sensorIds.length > 0) {
      query += ` AND sr.sensor_id = ANY($${paramIndex}::int[])`;
      params.push(filters.sensorIds);
      paramIndex++;
    }

    if (filters.startDate) {
      query += ` AND sr.timestamp >= $${paramIndex}::timestamp`;
      params.push(filters.startDate);
      paramIndex++;
    }

    if (filters.endDate) {
      query += ` AND sr.timestamp <= $${paramIndex}::timestamp`;
      params.push(filters.endDate);
      paramIndex++;
    }

    query += ` GROUP BY DATE_TRUNC('${interval.split(' ')[1].toLowerCase()}', sr.timestamp), s.id, s.name, s.sensor_type
               ORDER BY time_bucket DESC`;

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching aggregated data:', error);
    res.status(500).json({ error: 'Failed to fetch aggregated data' });
  }
});

// Get export data (CSV format)
router.get('/export', async (req: Request, res: Response) => {
  try {
    const filters = parseFilters(req.query);

    let query = `
      SELECT
        sr.timestamp,
        s.name as sensor_name,
        s.location,
        s.sensor_type,
        sr.temperature,
        sr.humidity,
        sr.pressure,
        sr.air_quality
      FROM sensor_readings sr
      JOIN sensors s ON sr.sensor_id = s.id
      WHERE 1=1
    `;
    const params: any[] = [];
    let paramIndex = 1;

    if (filters.sensorIds && filters.sensorIds.length > 0) {
      query += ` AND sr.sensor_id = ANY($${paramIndex}::int[])`;
      params.push(filters.sensorIds);
      paramIndex++;
    }

    if (filters.startDate) {
      query += ` AND sr.timestamp >= $${paramIndex}::timestamp`;
      params.push(filters.startDate);
      paramIndex++;
    }

    if (filters.endDate) {
      query += ` AND sr.timestamp <= $${paramIndex}::timestamp`;
      params.push(filters.endDate);
      paramIndex++;
    }

    query += ` ORDER BY sr.timestamp DESC LIMIT 100000`;

    const result = await pool.query(query, params);

    // Generate CSV
    const headers = ['Timestamp', 'Sensor Name', 'Location', 'Type', 'Temperature', 'Humidity', 'Pressure', 'Air Quality'];
    const rows = result.rows.map(row => [
      row.timestamp,
      row.sensor_name,
      row.location,
      row.sensor_type,
      row.temperature,
      row.humidity,
      row.pressure,
      row.air_quality
    ]);

    const csv = [headers, ...rows]
      .map(row => row.map(cell => `"${cell || ''}"`).join(','))
      .join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="sensor-data.csv"');
    res.send(csv);
  } catch (error) {
    console.error('Error exporting data:', error);
    res.status(500).json({ error: 'Failed to export data' });
  }
});

export default router;
