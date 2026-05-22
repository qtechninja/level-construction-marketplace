const express = require('express');
const router = express.Router();

// Deterministic mock weather keyed off the location string so the same site
// always shows consistent, plausible conditions — no external API/key needed.
const CONDITIONS = [
  { condition: 'Clear', icon: 'sun', siteNote: 'Good conditions for outdoor work.' },
  { condition: 'Partly Cloudy', icon: 'cloud-sun', siteNote: 'Mild — minimal impact on the schedule.' },
  { condition: 'Cloudy', icon: 'cloud', siteNote: 'Overcast but workable on site.' },
  { condition: 'Light Rain', icon: 'cloud-drizzle', siteNote: 'Cover materials; pours may need to wait.' },
  { condition: 'Rain', icon: 'cloud-rain', siteNote: 'Wet conditions — concrete and roofing work at risk.' },
  { condition: 'Windy', icon: 'wind', siteNote: 'High winds — secure scaffolding and crane work.' },
  { condition: 'Thunderstorm', icon: 'cloud-lightning', siteNote: 'Stop elevated work; monitor for lightning.' },
];

function hashString(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h * 31 + str.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

// GET /api/weather?location=Austin, TX
router.get('/', (req, res) => {
  try {
    const location = (req.query.location || 'Austin, TX').trim();
    const h = hashString(location.toLowerCase());

    const c = CONDITIONS[h % CONDITIONS.length];
    const temp = 58 + (h % 38); // 58–95°F
    const wind = 3 + (h % 22); // 3–24 mph
    const humidity = 30 + (h % 55); // 30–84%

    res.json({
      data: {
        location,
        temperature: temp,
        unit: 'F',
        windSpeed: wind,
        humidity,
        ...c,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to load weather' });
  }
});

module.exports = router;
