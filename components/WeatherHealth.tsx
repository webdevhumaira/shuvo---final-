
import React, { useState, useEffect } from 'react';
import { CloudSun, Droplets, Wind, Thermometer, Shirt, Activity, AlertTriangle, MapPin, Utensils, Loader2, RefreshCw, Umbrella, Navigation, ThermometerSun, HeartPulse, ExternalLink } from 'lucide-react';
import { analyzeWeatherHealth } from '../services/aiService';
import { WeatherData, WeatherHealthInsights } from '../types';

export const WeatherHealth = () => {
  const [loading, setLoading] = useState(true);
  const [location, setLocation] = useState<{lat: number, lng: number} | null>(null);
  const [locationName, setLocationName] = useState<string>('Locating...');
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [healthTips, setHealthTips] = useState<WeatherHealthInsights | null>(null);
  const [error, setError] = useState('');
  const [usingDefault, setUsingDefault] = useState(false);

  const fetchLocation = () => {
    setLoading(true);
    setError('');
    setLocationName('Locating...');

    if (!('geolocation' in navigator)) {
        handleLocationError(new Error('Geolocation not supported'));
        return;
    }

    // Configuration optimized for reliability over precision.
    // enableHighAccuracy: false prevents timeouts indoors and "denied" errors on some devices.
    const geoOptions = { 
        enableHighAccuracy: false, 
        timeout: 20000,            
        maximumAge: 300000         
    };

    navigator.geolocation.getCurrentPosition(
        (pos) => {
            setUsingDefault(false);
            setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
            // Location name fetching is handled in the useEffect
        },
        (err) => {
            handleLocationError(err);
        },
        geoOptions
    );
  };

  const handleLocationError = (err: any) => {
      console.warn("Geolocation warning:", err.message || "Unknown error"); 
      
      let msg = 'Location access denied.';
      // Detailed error mapping
      if (err.code === 1) msg = 'Location permission denied. Please enable it in browser settings.';
      if (err.code === 2) msg = 'Location unavailable. Signal weak.';
      if (err.code === 3) msg = 'Location request timed out.';
      
      setError(`${msg} Switching to default location (Dhaka).`);
      
      setUsingDefault(true);
      setLocationName('Dhaka');
      setLocation({ lat: 23.8103, lng: 90.4125 }); 
  };

  // Initial Load
  useEffect(() => {
    fetchLocation();
  }, []);

  // Fetch Weather when location updates
  useEffect(() => {
      if (!location) return;

      const fetchData = async () => {
          // Only set loading if we aren't already loading (prevents flicker on some updates)
          // But here we want to show loading for the weather fetch
          setLoading(true);
          
          try {
              // 1. Fetch Location Name (Reverse Geocoding) if not default
              if (!usingDefault) {
                  try {
                      const geoRes = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${location.lat}&longitude=${location.lng}&localityLanguage=en`);
                      if (geoRes.ok) {
                          const geoData = await geoRes.json();
                          const city = geoData.city || geoData.locality || geoData.principalSubdivision || "My Location";
                          setLocationName(city);
                      }
                  } catch (e) {
                      // Silent fail on geocoding name, keep coords or "My Location"
                      if (locationName === 'Locating...') setLocationName(`${location.lat.toFixed(2)}, ${location.lng.toFixed(2)}`);
                  }
              }

              // 2. Fetch Weather
              const res = await fetch(
                  `https://api.open-meteo.com/v1/forecast?latitude=${location.lat}&longitude=${location.lng}&current=temperature_2m,apparent_temperature,relative_humidity_2m,is_day,weather_code,wind_speed_10m&timezone=auto`
              );
              
              if (!res.ok) throw new Error("Weather API unavailable");
              const data = await res.json();
              if (!data.current) throw new Error("Weather data missing");

              const currentWeather: WeatherData = {
                  temperature: data.current.temperature_2m,
                  feelsLike: data.current.apparent_temperature,
                  humidity: data.current.relative_humidity_2m,
                  windSpeed: data.current.wind_speed_10m,
                  weatherCode: data.current.weather_code,
                  isDay: data.current.is_day === 1
              };

              setWeather(currentWeather);

              // 3. Get AI Insights
              const insights = await analyzeWeatherHealth(currentWeather);
              setHealthTips(insights);
              
              // If successful and real location, clear any previous errors
              if (!usingDefault) setError(''); 

          } catch (e) {
              console.error("Weather fetch error:", e);
              setError('Failed to update weather data.');
          } finally {
              setLoading(false);
          }
      };

      fetchData();
  }, [location, usingDefault]);

  const openAccuWeather = () => {
      if (!location) return;
      // Directs to AccuWeather search for the specific coordinates
      const url = `https://www.accuweather.com/en/search-locations?query=${location.lat},${location.lng}`;
      window.open(url, '_blank');
  };

  const getWeatherIcon = (code: number) => {
      if (code <= 3) return <CloudSun className="w-16 h-16 text-yellow-500" />; // Clear/Cloudy
      if (code <= 48) return <Wind className="w-16 h-16 text-slate-400" />; // Fog
      if (code <= 67) return <Umbrella className="w-16 h-16 text-blue-500" />; // Rain
      if (code <= 77) return <Thermometer className="w-16 h-16 text-cyan-500" />; // Snow/Hail (Rare)
      return <CloudSun className="w-16 h-16 text-slate-500" />;
  };

  const getWeatherDescription = (code: number) => {
      const codes: {[key: number]: string} = {
          0: "Clear Sky", 1: "Mainly Clear", 2: "Partly Cloudy", 3: "Overcast",
          45: "Foggy", 48: "Depositing Rime Fog",
          51: "Light Drizzle", 53: "Moderate Drizzle", 55: "Dense Drizzle",
          61: "Slight Rain", 63: "Moderate Rain", 65: "Heavy Rain",
          80: "Rain Showers", 81: "Moderate Showers", 82: "Violent Showers",
          95: "Thunderstorm", 96: "Thunderstorm with Hail"
      };
      return codes[code] || "Variable Conditions";
  };

  return (
    <div className="space-y-8 pb-20">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
            <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white font-heading tracking-tight">Weather & Health</h1>
            <p className="text-slate-600 dark:text-slate-300 font-semibold text-lg mt-1">Bio-meteorological health advisory</p>
        </div>
        <button 
            onClick={fetchLocation}
            disabled={loading}
            className="flex items-center bg-primary-600 text-white px-5 py-3 rounded-xl font-bold shadow-lg hover:bg-primary-700 transition-all disabled:opacity-50 active:scale-95"
        >
            {loading ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Navigation className="w-5 h-5 mr-2" />}
            {usingDefault ? "Retry GPS" : "Refresh Data"}
        </button>
      </header>

      {error && (
          <div className="p-4 bg-amber-50 dark:bg-amber-900/20 text-amber-800 dark:text-amber-200 rounded-2xl flex items-center justify-center font-bold text-sm border border-amber-100 dark:border-amber-800">
              <AlertTriangle className="w-5 h-5 mr-2" />
              {error}
          </div>
      )}

      {loading ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-4 animate-pulse">
              <div className="bg-primary-100 dark:bg-primary-900/30 p-4 rounded-full">
                  <Loader2 className="w-10 h-10 animate-spin text-primary-600 dark:text-white" />
              </div>
              <p className="text-slate-500 dark:text-slate-400 font-bold text-lg">Analyzing local atmosphere...</p>
          </div>
      ) : weather && healthTips ? (
          <div className="animate-in fade-in slide-in-from-bottom-4 space-y-6">
              
              {/* Main Weather Card - Clickable for AccuWeather */}
              <div 
                onClick={openAccuWeather}
                className="glass-panel p-8 rounded-[2.5rem] shadow-2xl border-white/60 dark:border-white/10 bg-gradient-to-br from-blue-500/10 to-purple-500/10 relative overflow-hidden cursor-pointer hover:scale-[1.01] transition-transform group"
                title="Click to view detailed forecast on AccuWeather"
              >
                  <div className="absolute top-4 right-4 p-2 bg-white/20 dark:bg-white/5 rounded-full backdrop-blur-md opacity-60 group-hover:opacity-100 transition-opacity">
                      <ExternalLink className="w-5 h-5 text-slate-600 dark:text-white" />
                  </div>

                  <div className="flex flex-col md:flex-row items-center justify-between gap-8 relative z-10">
                      <div className="text-center md:text-left">
                          <div className="flex items-center justify-center md:justify-start space-x-2 mb-2">
                              <MapPin className="w-5 h-5 text-slate-500 dark:text-slate-400" />
                              <span className="text-sm font-bold text-slate-600 dark:text-slate-300 uppercase tracking-widest">
                                  {locationName} {usingDefault && "(Default)"}
                              </span>
                          </div>
                          <h2 className="text-6xl md:text-8xl font-black text-slate-900 dark:text-white font-heading tracking-tighter">
                              {Math.round(weather.temperature)}°
                          </h2>
                          <p className="text-xl md:text-2xl font-bold text-slate-700 dark:text-slate-200 mt-1">
                              {getWeatherDescription(weather.weatherCode)}
                          </p>
                          <p className="text-xs font-bold text-blue-600 dark:text-blue-400 mt-2 group-hover:underline">
                              Tap for detailed AccuWeather Report
                          </p>
                      </div>
                      
                      <div className="flex flex-col items-center">
                          {getWeatherIcon(weather.weatherCode)}
                          <p className="text-sm font-bold text-slate-500 mt-2">{weather.isDay ? 'Daytime' : 'Nighttime'}</p>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 bg-white/40 dark:bg-white/5 p-4 rounded-2xl backdrop-blur-md">
                          <div className="flex items-center space-x-3">
                              <ThermometerSun className="w-6 h-6 text-orange-500" />
                              <div>
                                  <p className="text-xs font-extrabold text-slate-500 uppercase">Feels Like</p>
                                  <p className="text-lg font-bold text-slate-900 dark:text-white">{Math.round(weather.feelsLike)}°</p>
                              </div>
                          </div>
                          <div className="flex items-center space-x-3">
                              <Droplets className="w-6 h-6 text-blue-500" />
                              <div>
                                  <p className="text-xs font-extrabold text-slate-500 uppercase">Humidity</p>
                                  <p className="text-lg font-bold text-slate-900 dark:text-white">{weather.humidity}%</p>
                              </div>
                          </div>
                          <div className="flex items-center space-x-3">
                              <Wind className="w-6 h-6 text-slate-500" />
                              <div>
                                  <p className="text-xs font-extrabold text-slate-500 uppercase">Wind</p>
                                  <p className="text-lg font-bold text-slate-900 dark:text-white">{weather.windSpeed} km/h</p>
                              </div>
                          </div>
                      </div>
                  </div>
                  
                  <div className="mt-8 pt-6 border-t border-slate-200/50 dark:border-white/10">
                      <p className="text-lg text-slate-800 dark:text-slate-200 font-medium italic leading-relaxed text-center md:text-left">
                          "{String(healthTips.summary)}"
                      </p>
                  </div>
              </div>

              {/* Condition Trigger Alert - New AI Feature */}
              {healthTips.conditionTrigger && healthTips.conditionTrigger !== "Generally safe" && (
                  <div className="bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800 p-6 rounded-[2rem] animate-pulse">
                      <div className="flex items-center gap-3 mb-2">
                          <HeartPulse className="w-6 h-6 text-red-600 dark:text-white" />
                          <h3 className="text-lg font-black text-red-900 dark:text-white uppercase tracking-wide">Specific Condition Alert</h3>
                      </div>
                      <p className="text-red-800 dark:text-red-200 font-bold text-base leading-relaxed">
                          {healthTips.conditionTrigger}
                      </p>
                  </div>
              )}

              {/* Health Suggestions Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  <div className="glass-panel p-6 rounded-[2rem] border-blue-200 dark:border-blue-800/30 bg-blue-50/50 dark:bg-blue-900/10">
                      <div className="flex items-center gap-3 mb-3">
                          <div className="p-2 bg-blue-100 dark:bg-blue-800 rounded-lg text-blue-600 dark:text-blue-200">
                              <Droplets className="w-6 h-6" />
                          </div>
                          <h3 className="text-lg font-black text-blue-900 dark:text-blue-100 uppercase tracking-wide">Hydration</h3>
                      </div>
                      <p className="text-slate-700 dark:text-slate-300 font-medium">{String(healthTips.hydration)}</p>
                  </div>

                  <div className="glass-panel p-6 rounded-[2rem] border-amber-200 dark:border-amber-800/30 bg-amber-50/50 dark:bg-amber-900/10">
                      <div className="flex items-center gap-3 mb-3">
                          <div className="p-2 bg-amber-100 dark:bg-amber-800 rounded-lg text-amber-600 dark:text-amber-200">
                              <Shirt className="w-6 h-6" />
                          </div>
                          <h3 className="text-lg font-black text-amber-900 dark:text-amber-100 uppercase tracking-wide">Clothing</h3>
                      </div>
                      <p className="text-slate-700 dark:text-slate-300 font-medium">{String(healthTips.clothing)}</p>
                  </div>

                  <div className="glass-panel p-6 rounded-[2rem] border-emerald-200 dark:border-emerald-800/30 bg-emerald-50/50 dark:bg-emerald-900/10">
                      <div className="flex items-center gap-3 mb-3">
                          <div className="p-2 bg-emerald-100 dark:bg-emerald-800 rounded-lg text-emerald-600 dark:text-emerald-200">
                              <Activity className="w-6 h-6" />
                          </div>
                          <h3 className="text-lg font-black text-emerald-900 dark:text-emerald-100 uppercase tracking-wide">Activity</h3>
                      </div>
                      <p className="text-slate-700 dark:text-slate-300 font-medium">{String(healthTips.activity)}</p>
                  </div>

                  <div className="glass-panel p-6 rounded-[2rem] border-purple-200 dark:border-purple-800/30 bg-purple-50/50 dark:bg-purple-900/10">
                      <div className="flex items-center gap-3 mb-3">
                          <div className="p-2 bg-purple-100 dark:bg-purple-800 rounded-lg text-purple-600 dark:text-purple-200">
                              <Utensils className="w-6 h-6" />
                          </div>
                          <h3 className="text-lg font-black text-purple-900 dark:text-purple-100 uppercase tracking-wide">Dietary</h3>
                      </div>
                      <p className="text-slate-700 dark:text-slate-300 font-medium">{String(healthTips.dietary)}</p>
                  </div>

                  <div className="col-span-1 md:col-span-2 glass-panel p-6 rounded-[2rem] border-red-200 dark:border-red-800/30 bg-red-50/50 dark:bg-red-900/10">
                      <div className="flex items-center gap-3 mb-4">
                          <div className="p-2 bg-red-100 dark:bg-red-800 rounded-lg text-red-600 dark:text-red-200 animate-pulse">
                              <AlertTriangle className="w-6 h-6" />
                          </div>
                          <h3 className="text-lg font-black text-red-900 dark:text-red-100 uppercase tracking-wide">Disease Watch</h3>
                      </div>
                      <div className="flex flex-wrap gap-2">
                          {Array.isArray(healthTips.diseaseRisks) && healthTips.diseaseRisks.length > 0 ? healthTips.diseaseRisks.map((risk, i) => (
                              <span key={i} className="px-4 py-2 bg-white/60 dark:bg-black/20 rounded-xl font-bold text-red-700 dark:text-red-300 border border-red-100 dark:border-red-800 shadow-sm">
                                  {String(risk)}
                              </span>
                          )) : (
                              <span className="text-slate-500 font-medium">No specific risks detected.</span>
                          )}
                      </div>
                  </div>

              </div>
          </div>
      ) : null}
    </div>
  );
};
