export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        // Remove the data URL prefix (e.g., "data:image/jpeg;base64,")
        const base64 = reader.result.split(',')[1];
        resolve(base64);
      } else {
        reject(new Error('Failed to convert file to base64'));
      }
    };
    reader.onerror = (error) => reject(error);
  });
};

export const generateId = () => Math.random().toString(36).substring(2, 9);

// WMO Weather interpretation codes (WW)
export const getWeatherDescription = (code: number): string => {
  const codes: Record<number, string> = {
    0: '晴朗',
    1: '主要晴朗',
    2: '部分多云',
    3: '多云',
    45: '有雾',
    48: '沉积霜雾',
    51: '毛毛雨 (轻)',
    53: '毛毛雨 (中)',
    55: '毛毛雨 (密)',
    56: '冻毛毛雨 (轻)',
    57: '冻毛毛雨 (密)',
    61: '小雨',
    63: '中雨',
    65: '大雨',
    66: '冻雨 (轻)',
    67: '冻雨 (重)',
    71: '小雪',
    73: '中雪',
    75: '大雪',
    77: '雪粒',
    80: '阵雨 (轻)',
    81: '阵雨 (中)',
    82: '阵雨 (暴)',
    85: '阵雪 (轻)',
    86: '阵雪 (重)',
    95: '雷雨',
    96: '雷雨伴有冰雹 (轻)',
    99: '雷雨伴有冰雹 (重)',
  };
  return codes[code] || '未知天气';
};
