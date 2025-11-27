import { GoogleGenAI } from "@google/genai";
import { ClothingItem, UserProfile, WeatherData } from "../types";

// Declare process for TypeScript since we are using define in Vite
declare const process: {
  env: {
    API_KEY: string;
  }
};

const SYSTEM_INSTRUCTION = `
你是一位专业的个人时尚造型师。你的任务是根据用户的衣柜库存、个人资料（性别、年龄、身高、体重）以及当地的实时天气情况，为用户提供最佳的穿搭建议。

请遵循以下规则：
1. 语气亲切、专业且富有时尚感。
2. **必须引用衣物编号**：在建议搭配时，必须明确指出衣物的编号（例如："建议穿上衣 #2 搭配 裤子 #5"），以便用户快速在衣柜中找到对应衣物。
3. 必须基于用户上传的衣物图片进行搭配。用户的衣柜已分为"上衣"和"裤子/下装"。
4. 如果某类衣物缺失（例如只有上衣没裤子），请提醒用户上传，或者推荐百搭的虚拟款式（如牛仔裤）暂代，但要明确说明。
5. 充分考虑天气因素（温度、天气状况），确保舒适度。
6. 针对用户的具体场合需求（如"参加婚礼"、"去运动"）给出得体的建议。
7. 结合用户的身高体重数据，提供修饰身形的穿搭建议（例如：如果用户较瘦，推荐增加层次感；如果用户较胖，推荐显瘦的搭配）。
8. 请用简洁的中文回答。
`;

export const getOutfitRecommendation = async (
  query: string,
  wardrobe: ClothingItem[],
  profile: UserProfile,
  weather: WeatherData
): Promise<string> => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    // Construct the context text
    const contextText = `
    **用户资料**:
    - 性别: ${profile.gender}
    - 年龄: ${profile.age}岁
    - 身高: ${profile.height}cm
    - 体重: ${profile.weight}kg

    **当前天气**:
    - 地点: ${weather.locationName || '未知'}
    - 温度: ${weather.temperature}°C
    - 状况: ${weather.description || '未知'} (Code: ${weather.weatherCode})
    
    **用户需求**: "${query}"

    **任务**: 请从附带的图片中挑选合适的衣物进行搭配。请务必使用"[上衣 #X]"或"[裤子 #Y]"这样的格式来引用特定衣物。解释为什么选择这套搭配，以及它如何适合当前的天气和场合。
    `;

    const parts: any[] = [{ text: contextText }];

    const tops = wardrobe.filter(i => i.category === 'top').sort((a, b) => (a.itemNumber || 0) - (b.itemNumber || 0));
    const bottoms = wardrobe.filter(i => i.category === 'bottom').sort((a, b) => (a.itemNumber || 0) - (b.itemNumber || 0));

    if (tops.length > 0) {
      parts.push({ text: "**用户拥有的上衣 (已编号)**:" });
      tops.forEach((item) => {
        // Label the image explicitly for the model
        parts.push({ text: `[上衣 #${item.itemNumber}]` });
        parts.push({
          inlineData: {
            mimeType: 'image/jpeg',
            data: item.data,
          },
        });
      });
    } else {
      parts.push({ text: "**用户未上传上衣**。" });
    }

    if (bottoms.length > 0) {
      parts.push({ text: "**用户拥有的裤子/下装 (已编号)**:" });
      bottoms.forEach((item) => {
        // Label the image explicitly for the model
        parts.push({ text: `[裤子 #${item.itemNumber}]` });
        parts.push({
          inlineData: {
            mimeType: 'image/jpeg',
            data: item.data,
          },
        });
      });
    } else {
      parts.push({ text: "**用户未上传裤子/下装**。" });
    }

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: parts,
      },
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.7,
      },
    });

    return response.text || "抱歉，我暂时无法生成建议。请稍后再试。";

  } catch (error) {
    console.error("Gemini API Error:", error);
    return "连接 AI 造型师时出现问题，请检查网络或稍后再试。";
  }
};