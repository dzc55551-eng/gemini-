import React, { useState } from 'react';
import { WeatherCard } from './components/WeatherCard';
import { ProfileEditor } from './components/ProfileEditor';
import { Wardrobe } from './components/Wardrobe';
import { ChatInterface } from './components/ChatInterface';
import { ClothingItem, Gender, UserProfile, WeatherData } from './types';

function App() {
  const [weather, setWeather] = useState<WeatherData>({
    temperature: 0,
    weatherCode: 0,
    isDay: true,
    latitude: 0,
    longitude: 0,
    loading: true,
  });

  const [profile, setProfile] = useState<UserProfile>({
    gender: Gender.Male,
    age: 25,
    height: 175,
    weight: 65,
    isSetup: false,
  });

  const [wardrobe, setWardrobe] = useState<ClothingItem[]>([]);
  const [isProfileExpanded, setIsProfileExpanded] = useState(!profile.isSetup);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 pb-10">
      <div className="max-w-md mx-auto min-h-screen bg-white shadow-2xl overflow-hidden relative">
        
        {/* Top Header Section */}
        <div className="p-6 pb-2">
           <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600 mb-4">
             AI 智能穿搭助手
           </h1>
           <WeatherCard weather={weather} setWeather={setWeather} />
        </div>

        {/* Scrollable Content */}
        <div className="px-6 space-y-2">
          
          <ProfileEditor 
            profile={profile} 
            setProfile={setProfile} 
            isExpanded={isProfileExpanded}
            setIsExpanded={setIsProfileExpanded}
          />

          <Wardrobe items={wardrobe} setItems={setWardrobe} />

          <div className="mt-8">
             <ChatInterface 
               wardrobe={wardrobe} 
               profile={profile} 
               weather={weather} 
             />
          </div>
        </div>
        
        <div className="text-center py-6 text-xs text-slate-300">
           Powered by Gemini AI • Open-Meteo
        </div>
      </div>
    </div>
  );
}

export default App;