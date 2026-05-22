import { useEffect, useState } from 'react';
import {
  Sun, CloudSun, Cloud, CloudDrizzle, CloudRain, Wind, CloudLightning, Droplets, Thermometer,
} from 'lucide-react';
import { api } from '../lib/api';

const ICON_MAP = {
  sun: Sun,
  'cloud-sun': CloudSun,
  cloud: Cloud,
  'cloud-drizzle': CloudDrizzle,
  'cloud-rain': CloudRain,
  wind: Wind,
  'cloud-lightning': CloudLightning,
};

// Live (mock) weather strip for a job's site location — signals site-condition awareness.
export default function WeatherBanner({ location }) {
  const [weather, setWeather] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!location) return;
    let active = true;
    setWeather(null);
    setFailed(false);
    api
      .get(`/weather?location=${encodeURIComponent(location)}`)
      .then((res) => active && setWeather(res.data))
      .catch(() => active && setFailed(true));
    return () => {
      active = false;
    };
  }, [location]);

  if (failed) return null;

  if (!weather) {
    return <div className="h-[68px] rounded-xl bg-gradient-to-r from-sky-100 to-blue-100 animate-pulse" />;
  }

  const Icon = ICON_MAP[weather.icon] || Sun;

  return (
    <div className="rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 text-white p-4 shadow-sm">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <Icon className="w-9 h-9" />
          <div>
            <p className="text-2xl font-bold leading-none">
              {weather.temperature}°{weather.unit}
            </p>
            <p className="text-sm text-sky-100">{weather.condition} · {weather.location}</p>
          </div>
        </div>
        <div className="flex items-center gap-5 text-sm">
          <span className="flex items-center gap-1.5">
            <Wind className="w-4 h-4" /> {weather.windSpeed} mph
          </span>
          <span className="flex items-center gap-1.5">
            <Droplets className="w-4 h-4" /> {weather.humidity}%
          </span>
        </div>
      </div>
      <p className="mt-2 text-sm text-sky-50 flex items-center gap-1.5">
        <Thermometer className="w-4 h-4" /> {weather.siteNote}
      </p>
    </div>
  );
}
