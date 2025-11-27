export enum Gender {
  Male = '男',
  Female = '女',
  Other = '其他'
}

export interface UserProfile {
  gender: Gender;
  age: number;
  height: number; // in cm
  weight: number; // in kg
  isSetup: boolean;
}

export type ClothingCategory = 'top' | 'bottom';

export interface ClothingItem {
  id: string;
  data: string; // Base64 string
  timestamp: number;
  category: ClothingCategory;
  itemNumber: number;
}

export interface WeatherData {
  temperature: number;
  weatherCode: number;
  isDay: boolean;
  latitude: number;
  longitude: number;
  description?: string;
  locationName?: string;
  loading: boolean;
  error?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}