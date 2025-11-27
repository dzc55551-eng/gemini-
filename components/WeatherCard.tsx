import React, { useEffect, useState } from 'react';
import { WeatherData } from '../types';
import { getWeatherDescription } from '../utils';
import { CloudSun, Loader2, MapPin, Navigation, Search, X } from 'lucide-react';

interface WeatherCardProps {
  weather: WeatherData;
  setWeather: React.Dispatch<React.SetStateAction<WeatherData>>;
}

interface LocationSearchResult {
  id: number;
  name: string;
  admin1?: string;
  country?: string;
  latitude: number;
  longitude: number;
}

export const WeatherCard: React.FC<WeatherCardProps> = ({ weather, setWeather }) => {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<LocationSearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const fetchWeather = async (lat: number, lon: number, manualLocationName?: string) => {
    try {
      setWeather(prev => ({ ...prev, loading: true, error: undefined }));
      
      // 1. Fetch Weather Data
      const weatherResponse = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`
      );
      const weatherData = await weatherResponse.json();
      
      // 2. Determine Location Name
      let locationName = manualLocationName || "未知地点";
      
      if (!manualLocationName) {
        try {
          // Only reverse geocode if no manual name provided
          const locationResponse = await fetch(
            `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=zh`
          );
          const locationData = await locationResponse.json();
          locationName = locationData.city || locationData.locality || locationData.principalSubdivision || "未知地点";
        } catch (locError) {
          console.warn("Location fetch error", locError);
        }
      }
      
      if (weatherData.current_weather) {
        setWeather({
          temperature: weatherData.current_weather.temperature,
          weatherCode: weatherData.current_weather.weathercode,
          isDay: weatherData.current_weather.is_day === 1,
          latitude: lat,
          longitude: lon,
          description: getWeatherDescription(weatherData.current_weather.weathercode),
          locationName: locationName,
          loading: false,
        });
      }
    } catch (error) {
      console.error("Weather fetch error", error);
      setWeather(prev => ({ ...prev, loading: false, error: "无法获取天气" }));
    }
  };

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      setWeather(prev => ({ ...prev, error: "浏览器不支持定位" }));
      return;
    }

    setWeather(prev => ({ ...prev, loading: true }));
    
    navigator.geolocation.getCurrentPosition(
      (position) => {
        fetchWeather(position.coords.latitude, position.coords.longitude);
      },
      (error) => {
        setWeather(prev => ({ ...prev, loading: false, error: "定位权限被拒绝" }));
      }
    );
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    setSearchResults([]);
    
    try {
      // Increased count to 20 to ensure smaller cities in China are found
      const response = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(searchQuery)}&count=20&language=zh&format=json`
      );
      const data = await response.json();
      if (data.results) {
        setSearchResults(data.results);
      } else {
        setSearchResults([]); 
      }
    } catch (error) {
      console.error("Search error", error);
    } finally {
      setIsSearching(false);
    }
  };

  const selectLocation = (result: LocationSearchResult) => {
    fetchWeather(result.latitude, result.longitude, result.name);
    setIsSearchOpen(false);
    setSearchQuery('');
    setSearchResults([]);
  };

  useEffect(() => {
    // Attempt to get location on mount
    handleGetLocation();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="bg-gradient-to-r from-blue-500 to-indigo-600 rounded-2xl p-6 text-white shadow-lg mb-6 relative overflow-hidden transition-all">
      <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-white opacity-10 rounded-full blur-xl"></div>
      
      {isSearchOpen ? (
        <div className="relative z-20 animate-in fade-in zoom-in-95 duration-200">
          <div className="flex items-center gap-2 mb-3">
             <button 
               onClick={() => setIsSearchOpen(false)}
               className="p-1 hover:bg-white/20 rounded-full transition-colors"
             >
               <X size={20} />
             </button>
             <span className="font-medium">搜索城市</span>
          </div>
          
          <form onSubmit={handleSearch} className="flex gap-2 mb-3">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="输入城市名 (如: 北京, 上海, 广州)"
              className="flex-1 bg-white/20 border border-white/30 rounded-lg px-3 py-2 text-white placeholder:text-white/60 focus:outline-none focus:bg-white/30 transition-colors"
              autoFocus
            />
            <button 
              type="submit"
              disabled={isSearching}
              className="bg-white/20 hover:bg-white/30 px-3 py-2 rounded-lg transition-colors flex items-center justify-center min-w-[40px]"
            >
              {isSearching ? <Loader2 size={18} className="animate-spin" /> : <Search size={18} />}
            </button>
          </form>

          {searchResults.length > 0 && (
            <div className="bg-white/10 backdrop-blur-md rounded-lg overflow-hidden border border-white/20 max-h-[250px] overflow-y-auto no-scrollbar">
              {searchResults.map((result) => (
                <button
                  key={result.id}
                  onClick={() => selectLocation(result)}
                  className="w-full text-left px-3 py-2 hover:bg-white/20 transition-colors text-sm border-b border-white/10 last:border-0 flex flex-col"
                >
                  <span className="font-medium">{result.name}</span>
                  <span className="text-xs opacity-70">
                    {[result.admin1, result.country].filter(Boolean).join(', ')}
                  </span>
                </button>
              ))}
            </div>
          )}
          
          {searchQuery && !isSearching && searchResults.length === 0 && (
            <div className="text-center text-sm opacity-70 py-2">
               未找到相关城市，请尝试输入更详细的名称
            </div>
          )}
        </div>
      ) : (
        <div className="flex justify-between items-start z-10 relative">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h2 className="text-sm font-medium opacity-80 flex items-center gap-1">
                <MapPin size={16} /> {weather.locationName || "当地天气"}
              </h2>
              {!weather.loading && (
                <button 
                  onClick={() => setIsSearchOpen(true)}
                  className="p-1 bg-white/10 hover:bg-white/20 rounded-full transition-colors"
                  title="切换城市"
                >
                  <Search size={12} />
                </button>
              )}
            </div>
            
            {weather.loading ? (
              <div className="flex items-center gap-2 mt-2 h-10">
                <Loader2 className="animate-spin" />
                <span>更新中...</span>
              </div>
            ) : weather.error ? (
              <div className="mt-2 text-sm text-red-100 flex items-center gap-2">
                <span>{weather.error}</span>
                <button onClick={handleGetLocation} className="underline">重试</button>
              </div>
            ) : (
              <div className="mt-1">
                <div className="text-4xl font-bold">{weather.temperature}°C</div>
                <div className="text-lg opacity-90">{weather.description}</div>
              </div>
            )}
          </div>
          
          <div className="flex flex-col items-end">
             <CloudSun size={48} className="opacity-90" />
             {!weather.loading && !weather.error && (
               <button 
                  onClick={handleGetLocation}
                  className="mt-2 p-1.5 bg-white/20 hover:bg-white/30 rounded-full transition-colors flex items-center gap-1 text-xs px-2"
                  title="定位到当前位置"
               >
                  <Navigation size={12} />
                  <span>定位</span>
               </button>
             )}
          </div>
        </div>
      )}
    </div>
  );
};