import React, { useState } from 'react';
import { Gender, UserProfile } from '../types';
import { User, Ruler, Calendar, Check, Weight } from 'lucide-react';

interface ProfileEditorProps {
  profile: UserProfile;
  setProfile: (profile: UserProfile) => void;
  isExpanded: boolean;
  setIsExpanded: (expanded: boolean) => void;
}

export const ProfileEditor: React.FC<ProfileEditorProps> = ({ profile, setProfile, isExpanded, setIsExpanded }) => {
  const [formData, setFormData] = useState<UserProfile>(profile);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setProfile({ ...formData, isSetup: true });
    setIsExpanded(false);
  };

  if (!isExpanded) {
    return (
      <div 
        onClick={() => setIsExpanded(true)}
        className="bg-white rounded-xl p-4 shadow-sm border border-slate-100 flex justify-between items-center cursor-pointer hover:shadow-md transition-shadow mb-6"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600">
            <User size={20} />
          </div>
          <div>
            <h3 className="font-semibold text-slate-800">我的资料</h3>
            <p className="text-xs text-slate-500">
              {profile.isSetup 
                ? `${profile.gender}, ${profile.age}岁, ${profile.height}cm, ${profile.weight}kg` 
                : "点击完善资料以获得更精准推荐"}
            </p>
          </div>
        </div>
        <div className="text-slate-400 text-sm">编辑</div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl p-6 shadow-md border border-slate-100 mb-6 animate-in fade-in slide-in-from-top-4 duration-300">
      <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
        <User size={20} className="text-indigo-600" /> 编辑资料
      </h3>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">性别</label>
          <div className="flex gap-4">
            {Object.values(Gender).map((g) => (
              <label key={g} className={`flex-1 py-2 px-4 rounded-lg border text-center cursor-pointer transition-colors ${formData.gender === g ? 'bg-indigo-50 border-indigo-500 text-indigo-700' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
                <input 
                  type="radio" 
                  name="gender" 
                  value={g} 
                  checked={formData.gender === g}
                  onChange={() => setFormData({...formData, gender: g})}
                  className="hidden"
                />
                {g}
              </label>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1 flex items-center gap-1">
              <Calendar size={14} /> 年龄
            </label>
            <input 
              type="number" 
              value={formData.age || ''}
              onChange={(e) => setFormData({...formData, age: Number(e.target.value)})}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="25"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1 flex items-center gap-1">
              <Ruler size={14} /> 身高 (cm)
            </label>
            <input 
              type="number" 
              value={formData.height || ''}
              onChange={(e) => setFormData({...formData, height: Number(e.target.value)})}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="175"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1 flex items-center gap-1">
              <Weight size={14} /> 体重 (kg)
            </label>
            <input 
              type="number" 
              value={formData.weight || ''}
              onChange={(e) => setFormData({...formData, weight: Number(e.target.value)})}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="65"
              required
            />
          </div>
        </div>

        <button 
          type="submit" 
          className="w-full bg-indigo-600 text-white py-3 rounded-lg font-medium hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2"
        >
          <Check size={18} /> 保存资料
        </button>
      </form>
    </div>
  );
};