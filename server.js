import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Serve static frontend files from /public
app.use(express.static(path.join(__dirname, 'public')));

// Expose safe public configuration from .env to the browser
app.get('/api/config', (req, res) => {
  res.json({
    weatherUrl: process.env.OPEN_METEO_WEATHER_URL || 'https://api.open-meteo.com/v1/forecast',
    aqiUrl: process.env.OPEN_METEO_AQI_URL || 'https://air-quality-api.open-meteo.com/v1/air-quality',
    quakeUrl: process.env.USGS_QUAKE_URL || 'https://earthquake.usgs.gov/fdsnws/event/1/query',
    quakeDays: Number(process.env.QUAKE_LOOKBACK_DAYS || 45),
    quakeMinMag: Number(process.env.QUAKE_MIN_MAGNITUDE || 2.5),
    quakeLimit: Number(process.env.QUAKE_LIMIT || 40),
    bbox: {
      minLat: Number(process.env.INDIA_MIN_LAT || 6),
      maxLat: Number(process.env.INDIA_MAX_LAT || 38),
      minLon: Number(process.env.INDIA_MIN_LON || 68),
      maxLon: Number(process.env.INDIA_MAX_LON || 98)
    },
    worldBankPopUrl:
      process.env.WORLDBANK_POP_URL ||
      'https://api.worldbank.org/v2/country/IND/indicator/SP.POP.TOTL?format=json&per_page=3'
  });
});

// Optional secure proxy for India's data.gov.in API (keeps DATA_GOV_IN_API_KEY private)
app.get('/api/india-ogd/:resourceId', async (req, res) => {
  const apiKey = process.env.DATA_GOV_IN_API_KEY;
  if (!apiKey) {
    return res.status(400).json({ error: 'DATA_GOV_IN_API_KEY is not set in .env' });
  }
  try {
    const url = `https://api.data.gov.in/resource/${encodeURIComponent(req.params.resourceId)}?api-key=${apiKey}&format=json&limit=100`;
    const r = await fetch(url);
    const data = await r.json();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Upstream fetch failed' });
  }
});

app.listen(PORT, () => {
  console.log(`Bharat Civ Atlas running at http://localhost:${PORT}`)
});