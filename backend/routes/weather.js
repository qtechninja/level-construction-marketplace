const express = require('express');
const router = express.Router();

router.get('/', async (req, res) => {
  const { city } = req.query;
  if (!city) return res.status(400).json({ error: 'city parameter is required' });

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);

    const response = await fetch(
      `https://wttr.in/${encodeURIComponent(city)}?format=j1`,
      { signal: controller.signal, headers: { 'User-Agent': 'Level-Construction-App/1.0' } }
    );
    clearTimeout(timeout);

    if (!response.ok) {
      return res.status(502).json({ error: 'Weather service unavailable' });
    }

    const raw = await response.json();
    const current = raw.current_condition?.[0];
    if (!current) return res.status(502).json({ error: 'Invalid weather response' });

    res.json({
      data: {
        city,
        tempF: parseInt(current.temp_F, 10),
        tempC: parseInt(current.temp_C, 10),
        feelsLikeF: parseInt(current.FeelsLikeF, 10),
        description: current.weatherDesc?.[0]?.value || 'Unknown',
        humidity: parseInt(current.humidity, 10),
        windMph: parseInt(current.windspeedMiles, 10),
        uvIndex: parseInt(current.uvIndex, 10),
      },
    });
  } catch (err) {
    if (err.name === 'AbortError') {
      return res.status(504).json({ error: 'Weather service timed out' });
    }
    console.error('Weather error:', err.message);
    res.status(502).json({ error: 'Could not fetch weather data' });
  }
});

module.exports = router;
