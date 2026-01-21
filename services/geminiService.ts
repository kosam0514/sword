import { GoogleGenAI, Type } from "@google/genai";

const apiKey = process.env.API_KEY || '';
// Initialize the client only if the key is available, but we'll handle missing keys gracefully in the functions.
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

export const generateSwordLore = async (level: number): Promise<{ name: string; description: string } | null> => {
  if (!ai) {
    console.warn("Gemini API Key missing");
    return null;
  }

  const prompt = `
    판타지 RPG 게임의 검 이름과 짧은 한 문장의 설명을 한국어로 생성해주세요. 이 검은 +${level} 강화되었습니다.
    
    레벨 0-5: 기본, 일반 등급 (예: 튼튼한 철검, 예리한 롱소드)
    레벨 6-10: 희귀, 마법 등급 (예: 푸른 서리 검, 화염의 칼날)
    레벨 11-15: 영웅, 전설 등급 (예: 용살자의 대검, 고대 왕의 검)
    레벨 16+: 신화, 초월 등급 (예: 천지창조, 공허의 집행자)
    
    이름은 멋지고 중2병스럽지 않으면서 고풍스럽게 지어주세요.
    설명은 검의 분위기를 잘 나타내는 문장으로 작성해주세요.
    
    JSON 형식으로 응답해주세요.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            description: { type: Type.STRING }
          },
          required: ["name", "description"]
        }
      }
    });

    const text = response.text;
    if (!text) return null;
    return JSON.parse(text);
  } catch (error) {
    console.error("Failed to generate sword lore:", error);
    return null;
  }
};