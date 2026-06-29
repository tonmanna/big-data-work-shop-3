import pool from '../config/database';

interface SensorReading {
  sensor_id: number;
  temperature: number;
  humidity: number;
  pressure: number;
  air_quality: number;
  timestamp: Date;
}

function generateRandomReading(sensorId: number, baseTime: Date): SensorReading {
  // Realistic variations based on sensor type
  const temperature = 20 + Math.random() * 15;
  const humidity = 30 + Math.random() * 40;
  const pressure = 1013 + Math.random() * 10 - 5;
  const air_quality = Math.floor(10 + Math.random() * 190);

  return {
    sensor_id: sensorId,
    temperature: parseFloat(temperature.toFixed(2)),
    humidity: parseFloat(humidity.toFixed(2)),
    pressure: parseFloat(pressure.toFixed(2)),
    air_quality,
    timestamp: baseTime,
  };
}

async function importData() {
  const client = await pool.connect();

  try {
    console.log('Starting data import...');

    // Get all sensors
    const sensorsResult = await client.query('SELECT id FROM sensors');
    const sensors = sensorsResult.rows;

    if (sensors.length === 0) {
      console.error('No sensors found in database');
      return;
    }

    console.log(`Found ${sensors.length} sensors`);

    // Generate readings: 10K to 100K readings per sensor
    const readingsPerSensor = 2000; // Total ~20K readings
    const totalReadings = sensors.length * readingsPerSensor;

    console.log(`Generating ${totalReadings} readings...`);

    const batchSize = 1000;
    let inserted = 0;

    // Generate data for the last 30 days
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    for (let sensorIdx = 0; sensorIdx < sensors.length; sensorIdx++) {
      const sensorId = sensors[sensorIdx].id;
      const readings: SensorReading[] = [];

      // Generate readings at 12-minute intervals for 30 days
      for (let i = 0; i < readingsPerSensor; i++) {
        const timeOffset = (i / readingsPerSensor) * (30 * 24 * 60 * 60 * 1000);
        const readingTime = new Date(thirtyDaysAgo.getTime() + timeOffset);
        readings.push(generateRandomReading(sensorId, readingTime));
      }

      // Insert in batches
      for (let batch = 0; batch < readings.length; batch += batchSize) {
        const batchReadings = readings.slice(batch, batch + batchSize);

        const values = batchReadings
          .map((r, idx) => {
            const paramIndex = idx * 6 + 1;
            return `($${paramIndex}, $${paramIndex + 1}, $${paramIndex + 2}, $${paramIndex + 3}, $${paramIndex + 4}, $${paramIndex + 5})`;
          })
          .join(',');

        const params = batchReadings.flatMap(r => [
          r.sensor_id,
          r.temperature,
          r.humidity,
          r.pressure,
          r.air_quality,
          r.timestamp.toISOString(),
        ]);

        await client.query(
          `INSERT INTO sensor_readings (sensor_id, temperature, humidity, pressure, air_quality, timestamp)
           VALUES ${values}`,
          params
        );

        inserted += batchReadings.length;
        const progress = ((inserted / totalReadings) * 100).toFixed(1);
        console.log(`Progress: ${progress}% (${inserted}/${totalReadings} readings)`);
      }
    }

    console.log(`✓ Successfully imported ${inserted} sensor readings`);

    // Print summary statistics
    const statsResult = await client.query(`
      SELECT
        COUNT(*) as total_readings,
        MIN(timestamp) as earliest_reading,
        MAX(timestamp) as latest_reading,
        (SELECT COUNT(DISTINCT sensor_id) FROM sensor_readings) as unique_sensors
      FROM sensor_readings
    `);

    const stats = statsResult.rows[0];
    console.log('\nImport Summary:');
    console.log(`Total Readings: ${stats.total_readings}`);
    console.log(`Unique Sensors: ${stats.unique_sensors}`);
    console.log(`Earliest Reading: ${stats.earliest_reading}`);
    console.log(`Latest Reading: ${stats.latest_reading}`);
  } catch (error) {
    console.error('Error during data import:', error);
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

importData()
  .then(() => {
    console.log('\n✓ Data import completed successfully');
    process.exit(0);
  })
  .catch(err => {
    console.error('✗ Data import failed:', err);
    process.exit(1);
  });
