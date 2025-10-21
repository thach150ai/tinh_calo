export type Tab = 'dashboard' | 'camera' | 'log' | 'profile' | 'guide';

export interface Macros {
  carbs: number;
  protein: number;
  fat: number;
}

export interface FoodItem {
  name: string;
  calories: number;
  macros: Macros;
  portion: string;
}

export interface Meal {
  id: number;
  name: string;
  calories: number;
  macros: Macros;
  items: FoodItem[];
  imageUrl: string;
  portion: string;
  advice: string;
  allergyWarning?: string;
  date: Date;
  type: 'Bữa sáng' | 'Bữa trưa' | 'Bữa tối' | 'Bữa phụ';
}

export type Goal = 'giảm cân' | 'duy trì' | 'tăng cơ';
export type ActivityLevel = 'ít vận động' | 'vận động nhẹ' | 'vận động vừa' | 'rất năng động';

export interface UserProfile {
  height: number;
  weight: number;
  goal: Goal;
  activityLevel: ActivityLevel;
  allergies: string[];
}

export interface MealSuggestion {
  name: string;
  description: string;
  calories: number;
}