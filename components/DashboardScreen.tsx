import React, { useMemo, useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import type { Meal, UserProfile, MealSuggestion } from '../types';
import { getMealSuggestions } from '../services/geminiService';
import { Smile, Droplet, PlusCircle, MinusCircle, Sparkles, UtensilsCrossed } from 'lucide-react';
import AllergyBanner from './AllergyBanner';

interface DashboardScreenProps {
  mealLog: Meal[];
  userProfile: UserProfile;
}

const COLORS = ['#16a34a', '#facc15', '#ef4444']; // Green for Protein, Yellow for Carbs, Red for Fat
const WATER_TARGET = 8; // Target 8 glasses of water a day

const DashboardScreen: React.FC<DashboardScreenProps> = ({ mealLog, userProfile }) => {
  const today = new Date().toDateString();
  
  const [waterIntake, setWaterIntake] = useState(() => {
    const savedWater = localStorage.getItem('waterIntake');
    const savedDate = localStorage.getItem('waterIntakeDate');
    if (savedWater && savedDate === today) {
        return JSON.parse(savedWater);
    }
    return 4; // Reset to default if it's a new day
  });

  const [suggestions, setSuggestions] = useState<MealSuggestion[]>([]);
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(true);
  
  useEffect(() => {
    localStorage.setItem('waterIntake', JSON.stringify(waterIntake));
    localStorage.setItem('waterIntakeDate', today);
  }, [waterIntake, today]);

  useEffect(() => {
    const fetchSuggestions = async () => {
      setIsLoadingSuggestions(true);
      try {
        const result = await getMealSuggestions(userProfile, mealLog);
        setSuggestions(result);
      } catch (error) {
        console.error("Failed to fetch suggestions:", error);
      } finally {
        setIsLoadingSuggestions(false);
      }
    };
    fetchSuggestions();
  }, [userProfile, mealLog]);

  const todayLog = useMemo(() => mealLog.filter(meal => new Date(meal.date).toDateString() === today), [mealLog, today]);

  const totalCaloriesToday = useMemo(() => todayLog.reduce((sum, meal) => sum + meal.calories, 0), [todayLog]);
  
  const totalMacrosToday = useMemo(() => {
    return todayLog.reduce(
      (totals, meal) => {
        totals.protein += meal.macros.protein;
        totals.carbs += meal.macros.carbs;
        totals.fat += meal.macros.fat;
        return totals;
      },
      { protein: 0, carbs: 0, fat: 0 }
    );
  }, [todayLog]);

  const pieData = [
    { name: 'Protein (g)', value: totalMacrosToday.protein },
    { name: 'Carbs (g)', value: totalMacrosToday.carbs },
    { name: 'Fat (g)', value: totalMacrosToday.fat },
  ].filter(d => d.value > 0);

  const weeklyData = useMemo(() => {
    const data: { name: string; calories: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dayStr = d.toLocaleDateString('vi-VN', { weekday: 'short' });
      const dayLog = mealLog.filter(meal => new Date(meal.date).toDateString() === d.toDateString());
      const totalCals = dayLog.reduce((sum, meal) => sum + meal.calories, 0);
      data.push({ name: dayStr, calories: totalCals });
    }
    return data;
  }, [mealLog]);

  const targetCalories = useMemo(() => {
    const baseCals = userProfile.weight * 24;
    const activityMultipliers = { 'ít vận động': 1.2, 'vận động nhẹ': 1.375, 'vận động vừa': 1.55, 'rất năng động': 1.725 };
    let cals = baseCals * activityMultipliers[userProfile.activityLevel];
    if (userProfile.goal === 'giảm cân') cals -= 500;
    if (userProfile.goal === 'tăng cơ') cals += 500;
    return Math.round(cals);
  }, [userProfile]);

  return (
    <div className="p-4 space-y-6">
      <header>
        <h1 className="text-3xl font-bold text-gray-800">Tổng quan</h1>
        <p className="text-gray-500">Chào mừng trở lại!</p>
      </header>
      
      <AllergyBanner allergies={userProfile.allergies} />
      
      <div className="bg-white p-4 rounded-xl shadow-md">
        <h2 className="font-bold text-lg mb-2 text-green-700">Hôm nay</h2>
        <div className="flex justify-between items-center">
            <div>
                <p className="text-3xl font-bold">{totalCaloriesToday.toLocaleString('vi-VN')}</p>
                <p className="text-gray-500">/ {targetCalories.toLocaleString('vi-VN')} calo</p>
            </div>
            <div className="w-1/2 h-28">
                <ResponsiveContainer>
                    <PieChart>
                        <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={50} fill="#8884d8">
                            {pieData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        <Tooltip />
                    </PieChart>
                </ResponsiveContainer>
            </div>
        </div>
        <div className="flex justify-around text-center mt-2 text-sm">
            <div><span className="font-bold text-green-600">{totalMacrosToday.protein}g</span> <p>Protein</p></div>
            <div><span className="font-bold text-yellow-500">{totalMacrosToday.carbs}g</span> <p>Carbs</p></div>
            <div><span className="font-bold text-red-500">{totalMacrosToday.fat}g</span> <p>Fat</p></div>
        </div>
      </div>

      <div className="bg-white p-4 rounded-xl shadow-md">
        <div className="flex items-center mb-3">
          <Droplet className="text-blue-500 mr-2" size={24}/>
          <h2 className="font-bold text-lg text-blue-700">Theo dõi nước uống</h2>
        </div>
        <div className="flex justify-center items-center my-3 space-x-2">
            {Array.from({ length: WATER_TARGET }, (_, i) => (
                <Droplet key={i} size={28} className={`transition-colors duration-300 ${i < waterIntake ? 'text-blue-500 fill-current' : 'text-gray-300'}`}/>
            ))}
        </div>
        <div className="flex items-center justify-center space-x-6">
          <button onClick={() => setWaterIntake(v => Math.max(0, v - 1))} className="text-gray-400 hover:text-blue-600 transition-colors" aria-label="Giảm một ly nước"><MinusCircle size={32}/></button>
          <div className="text-center">
              <p className="text-2xl font-bold text-blue-600">{waterIntake} <span className="text-lg text-gray-500">/ {WATER_TARGET} ly</span></p>
          </div>
          <button onClick={() => setWaterIntake(v => Math.min(20, v + 1))} className="text-gray-400 hover:text-blue-600 transition-colors" aria-label="Thêm một ly nước"><PlusCircle size={32}/></button>
        </div>
        {waterIntake >= WATER_TARGET ? (
             <p className="text-center text-sm text-green-600 font-semibold mt-3">Tuyệt vời! Bạn đã uống đủ nước hôm nay.</p>
        ) : (
            <p className="text-center text-sm text-gray-500 mt-3">Hãy tiếp tục uống đủ nước để cơ thể luôn khỏe mạnh nhé!</p>
        )}
      </div>

      <div className="bg-white p-4 rounded-xl shadow-md">
        <div className="flex items-center mb-3">
            <Sparkles className="text-yellow-500 mr-2" size={24}/>
            <h2 className="font-bold text-lg text-yellow-700">Gợi ý cho bạn</h2>
        </div>
        {isLoadingSuggestions ? (
             <div className="flex items-center justify-center p-4 space-x-2 text-gray-500">
                <div className="animate-spin"><UtensilsCrossed size={20} /></div>
                <p>AI đang chuẩn bị gợi ý...</p>
            </div>
        ) : (
            <div className="space-y-3">
                {suggestions.map((suggestion, index) => (
                    <div key={index} className="bg-gray-100 p-3 rounded-lg">
                        <div className="flex justify-between items-start">
                            <p className="font-semibold">{suggestion.name}</p>
                            <p className="text-sm font-medium text-green-600">{suggestion.calories} cal</p>
                        </div>
                        <p className="text-sm text-gray-600">{suggestion.description}</p>
                    </div>
                ))}
            </div>
        )}
      </div>

      <div className="bg-white p-4 rounded-xl shadow-md">
        <h2 className="font-bold text-lg mb-4 text-green-700">Tổng kết tuần</h2>
        <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                    <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{fill: '#6b7280'}}/>
                    <YAxis tickLine={false} axisLine={false} tick={{fill: '#6b7280'}}/>
                    <Tooltip cursor={{fill: 'rgba(22, 163, 74, 0.1)'}}/>
                    <Bar dataKey="calories" fill="#16a34a" radius={[10, 10, 0, 0]} />
                </BarChart>
            </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-green-100 border-l-4 border-green-500 text-green-800 p-4 rounded-r-lg shadow-md flex items-start">
        <Smile size={24} className="mr-3 flex-shrink-0" />
        <div>
          <h3 className="font-bold">AI Nhận xét</h3>
          <p className="text-sm">Bạn đang làm rất tốt! Hãy tiếp tục uống đủ nước và thêm rau xanh vào bữa tối nhé.</p>
        </div>
      </div>
    </div>
  );
};

export default DashboardScreen;