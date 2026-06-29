import { Router } from 'express';
import pool from '../config/database';

const router = Router();

// Get all sensors
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM sensors ORDER BY name'
    );
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching sensors:', error);
    res.status(500).json({ error: 'Failed to fetch sensors' });
  }
});

// Get sensor by ID with latest reading
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const sensor = await pool.query(
      'SELECT * FROM sensors WHERE id = $1',
      [id]
    );

    if (sensor.rows.length === 0) {
      return res.status(404).json({ error: 'Sensor not found' });
    }

    const latestReading = await pool.query(
      'SELECT * FROM sensor_readings WHERE sensor_id = $1 ORDER BY timestamp DESC LIMIT 1',
      [id]
    );

    res.json({
      ...sensor.rows[0],
      latestReading: latestReading.rows[0] || null
    });
  } catch (error) {
    console.error('Error fetching sensor:', error);
    res.status(500).json({ error: 'Failed to fetch sensor' });
  }
});

// Get sensor statistics
router.get('/:id/stats', async (req, res) => {
  try {
    const { id } = req.params;
    const { days = 7 } = req.query;

    const result = await pool.query(`
      SELECT
        AVG(temperature) as avg_temperature,
        MAX(temperature) as max_temperature,
        MIN(temperature) as min_temperature,
        AVG(humidity) as avg_humidity,
        MAX(humidity) as max_humidity,
        MIN(humidity) as min_humidity,
        AVG(pressure) as avg_pressure,
        MAX(air_quality) as max_air_quality,
        MIN(air_quality) as min_air_quality,
        COUNT(*) as reading_count
      FROM sensor_readings
      WHERE sensor_id = $1 AND timestamp > NOW() - INTERVAL '1 day' * $2
    `, [id, days]);

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching sensor stats:', error);
    res.status(500).json({ error: 'Failed to fetch sensor statistics' });
  }
});

export default router;
