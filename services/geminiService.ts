import { GoogleGenAI, Type } from '@google/genai';
import type { Meal, MealSuggestion, UserProfile } from '../types';

// Initialize the Gemini AI model
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Analyzes a food image using the Gemini Vision model.
 * It identifies all food items, analyzes each, and provides a total summary.
 * @param base64Image The base64 encoded image string (data URL).
 * @param userAllergies An array of user's allergies.
 * @returns A promise that resolves to a Meal object with nutritional analysis for the entire meal.
 */
export const analyzeImage = async (base64Image: string, userAllergies: string[]): Promise<Meal> => {
  // 1. Prepare image data for Gemini.
  const [header, data] = base64Image.split(',');
  if (!header || !data) {
    throw new Error('Invalid base64 image format');
  }
  const mimeTypeMatch = header.match(/:(.*?);/);
  if (!mimeTypeMatch || !mimeTypeMatch[1]) {
    throw new Error('Could not determine mime type from base64 image');
  }
  const mimeType = mimeTypeMatch[1];

  const imagePart = {
    inlineData: {
      mimeType,
      data,
    },
  };

  // 2. Define the new, more detailed JSON schema for a multi-item meal.
  const responseSchema = {
    type: Type.OBJECT,
    properties: {
        mealName: { type: Type.STRING, description: 'Tên tổng hợp cho cả bữa ăn (ví dụ: "Cơm sườn bì chả và canh").' },
        items: {
            type: Type.ARRAY,
            description: 'Danh sách tất cả các món ăn và đồ uống nhận diện được trong ảnh.',
            items: {
                type: Type.OBJECT,
                properties: {
                    name: { type: Type.STRING, description: 'Tên của một món ăn/đồ uống cụ thể.' },
                    calories: { type: Type.NUMBER, description: 'Lượng calo ước tính cho món này.' },
                    macros: {
                        type: Type.OBJECT,
                        properties: {
                            protein: { type: Type.NUMBER, description: 'Lượng protein (g).' },
                            carbs: { type: Type.NUMBER, description: 'Lượng carb (g).' },
                            fat: { type: Type.NUMBER, description: 'Lượng chất béo (g).' },
                        },
                        required: ['protein', 'carbs', 'fat'],
                    },
                    portion: { type: Type.STRING, description: 'Khẩu phần/khối lượng ước tính cho món này.' },
                    allergens: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                      description: 'Chất gây dị ứng tiềm ẩn trong món này. Trả về mảng rỗng nếu không có.'
                    }
                },
                required: ['name', 'calories', 'macros', 'portion', 'allergens']
            }
        },
        totalCalories: { type: Type.NUMBER, description: 'Tổng lượng calo của tất cả các món cộng lại.' },
        totalMacros: {
            type: Type.OBJECT,
            properties: {
                protein: { type: Type.NUMBER, description: 'Tổng protein (g).' },
                carbs: { type: Type.NUMBER, description: 'Tổng carb (g).' },
                fat: { type: Type.NUMBER, description: 'Tổng chất béo (g).' },
            },
            required: ['protein', 'carbs', 'fat'],
        },
        totalPortion: { type: Type.STRING, description: 'Mô tả chung về khẩu phần của cả bữa ăn.' },
        advice: { type: Type.STRING, description: 'Một lời khuyên dinh dưỡng tổng hợp cho cả bữa ăn bằng tiếng Việt.' },
    },
    required: ['mealName', 'items', 'totalCalories', 'totalMacros', 'totalPortion', 'advice'],
  };
  
  // 3. Create a detailed prompt instructing the model to identify and summarize all items.
  const prompt = `Bạn là một chuyên gia dinh dưỡng AI. Phân tích hình ảnh này và nhận diện TẤT CẢ các món ăn và đồ uống có trong đó.
Với mỗi món, hãy ước tính calo, macros (protein, carbs, fat), khẩu phần và các chất gây dị ứng tiềm ẩn.
Sau đó, tính toán tổng cộng calo và macros cho toàn bộ bữa ăn.
Cuối cùng, đưa ra một tên gọi chung cho bữa ăn và một lời khuyên dinh dưỡng tổng hợp.
Hồ sơ người dùng có các dị ứng sau: ${userAllergies.join(', ')}. Hãy đặc biệt chú ý đến các thành phần này khi phân tích và đưa ra cảnh báo nếu cần.
Cung cấp kết quả theo định dạng JSON được yêu cầu.`;

  // 4. Call the Gemini API.
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: {
      parts: [imagePart, { text: prompt }],
    },
    config: {
      responseMimeType: "application/json",
      responseSchema,
    },
  });

  const analysisResult = JSON.parse(response.text);

  // 5. Check for allergies across all identified items.
  let allergyWarning: string | undefined = undefined;
  const foundAllergensList: string[] = [];
  
  if (analysisResult.items && Array.isArray(analysisResult.items)) {
    for (const item of analysisResult.items) {
      if (item.allergens && Array.isArray(item.allergens)) {
        for (const allergen of item.allergens) {
          if (userAllergies.some(userAllergen => userAllergen.toLowerCase().includes(allergen.toLowerCase()))) {
            if (!foundAllergensList.includes(allergen)) {
              foundAllergensList.push(allergen);
            }
          }
        }
      }
    }
  }
  
  if (foundAllergensList.length > 0) {
    allergyWarning = `Cảnh báo: Bữa ăn này có thể chứa thành phần bạn bị dị ứng: ${foundAllergensList.join(', ')}.`;
  }
  
  // 6. Determine meal type based on the time of day.
  const hour = new Date().getHours();
  let mealType: 'Bữa sáng' | 'Bữa trưa' | 'Bữa tối' | 'Bữa phụ';
  if (hour >= 5 && hour < 10) {
      mealType = 'Bữa sáng';
  } else if (hour >= 10 && hour < 14) {
      mealType = 'Bữa trưa';
  } else if (hour >= 17 && hour < 21) {
      mealType = 'Bữa tối';
  } else {
      mealType = 'Bữa phụ';
  }

  // 7. Construct and return the final Meal object using the summarized data.
  return {
    id: 0, // A temporary ID, will be replaced when logged.
    imageUrl: base64Image,
    date: new Date(),
    name: analysisResult.mealName,
    calories: analysisResult.totalCalories,
    macros: analysisResult.totalMacros,
    items: (analysisResult.items || []).map((item: any) => ({
        name: item.name,
        calories: item.calories,
        macros: item.macros,
        portion: item.portion,
    })),
    portion: analysisResult.totalPortion,
    advice: analysisResult.advice,
    allergyWarning,
    type: mealType,
  };
};

/**
 * Gets personalized meal suggestions from Gemini based on the user's profile and today's meal log.
 * @param profile The user's profile.
 * @param mealLog The user's entire meal log.
 * @returns A promise that resolves to an array of meal suggestions.
 */
export const getMealSuggestions = async (profile: UserProfile, mealLog: Meal[]): Promise<MealSuggestion[]> => {
    // 1. Summarize today's intake
    const today = new Date().toDateString();
    const todayLog = mealLog.filter(meal => new Date(meal.date).toDateString() === today);
    const totalCaloriesToday = todayLog.reduce((sum, meal) => sum + meal.calories, 0);
    const totalMacrosToday = todayLog.reduce(
      (totals, meal) => {
        totals.protein += meal.macros.protein;
        totals.carbs += meal.macros.carbs;
        totals.fat += meal.macros.fat;
        return totals;
      },
      { protein: 0, carbs: 0, fat: 0 }
    );

    // 2. Define the JSON schema for the response
    const responseSchema = {
        type: Type.ARRAY,
        items: {
            type: Type.OBJECT,
            properties: {
                name: { type: Type.STRING, description: 'Tên món ăn được gợi ý.' },
                description: { type: Type.STRING, description: 'Mô tả ngắn gọn về lợi ích của món ăn đối với mục tiêu người dùng.' },
                calories: { type: Type.NUMBER, description: 'Lượng calo ước tính của món ăn.' },
            },
            required: ['name', 'description', 'calories'],
        },
    };

    // 3. Create a detailed prompt for Gemini
    const prompt = `Bạn là một chuyên gia dinh dưỡng AI. Dựa vào thông tin sau của người dùng:
- Mục tiêu: ${profile.goal}
- Cân nặng: ${profile.weight} kg, Chiều cao: ${profile.height} cm
- Mức độ hoạt động: ${profile.activityLevel}
- Dị ứng: ${profile.allergies.join(', ') || 'Không có'}
- Lượng calo đã nạp hôm nay: ${totalCaloriesToday} calo
- Macros đã nạp hôm nay: ${totalMacrosToday.protein}g Protein, ${totalMacrosToday.carbs}g Carb, ${totalMacrosToday.fat}g Fat

Dựa vào dữ liệu trên, hãy gợi ý 3 bữa ăn (ví dụ: bữa tối hoặc bữa phụ) phù hợp cho phần còn lại của ngày hôm nay để giúp họ đạt được mục tiêu.
Các gợi ý phải là món ăn Việt Nam phổ biến, ngon miệng và phù hợp.
KHÔNG gợi ý món ăn có chứa thành phần người dùng bị dị ứng.
Cung cấp kết quả theo định dạng JSON được yêu cầu.`;

    // 4. Call the Gemini API
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: {
            parts: [{ text: prompt }],
        },
        config: {
            responseMimeType: "application/json",
            responseSchema,
        },
    });

    // 5. Parse and return the result
    const suggestions = JSON.parse(response.text);
    return suggestions;
};
