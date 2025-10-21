
import React, { useState } from 'react';
import type { Meal } from '../types';
import { Utensils, Coffee, Sandwich, Soup, Cookie } from 'lucide-react';

interface LogScreenProps {
  mealLog: Meal[];
}

type MealTypeFilter = 'Tất cả' | 'Bữa sáng' | 'Bữa trưa' | 'Bữa tối' | 'Bữa phụ';

const MealTypeChip: React.FC<{label: string, icon: React.ReactNode, isActive: boolean, onClick: () => void}> = ({ label, icon, isActive, onClick }) => (
    <button onClick={onClick} className={`flex items-center space-x-2 px-4 py-2 rounded-full text-sm font-medium transition-colors duration-200 ${isActive ? 'bg-green-600 text-white shadow-md' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}>
        {icon}
        <span>{label}</span>
    </button>
)

const LogScreen: React.FC<LogScreenProps> = ({ mealLog }) => {
  const [filter, setFilter] = useState<MealTypeFilter>('Tất cả');
  
  const filters: {label: MealTypeFilter, icon: React.ReactNode}[] = [
      {label: 'Tất cả', icon: <Utensils size={16}/>},
      {label: 'Bữa sáng', icon: <Coffee size={16}/>},
      {label: 'Bữa trưa', icon: <Sandwich size={16}/>},
      {label: 'Bữa tối', icon: <Soup size={16}/>},
      {label: 'Bữa phụ', icon: <Cookie size={16}/>},
  ];

  const filteredLog = mealLog.filter(meal => filter === 'Tất cả' || meal.type === filter);

  const groupedByDate = filteredLog.reduce((acc, meal) => {
    const date = new Date(meal.date).toLocaleDateString('vi-VN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    if (!acc[date]) {
      acc[date] = [];
    }
    acc[date].push(meal);
    return acc;
  }, {} as Record<string, Meal[]>);

  return (
    <div className="p-4">
      <h1 className="text-3xl font-bold text-gray-800 mb-4">Nhật ký Dinh dưỡng</h1>

      <div className="sticky top-0 bg-gray-50 py-2 -mx-4 px-4 z-10">
        <div className="flex space-x-2 overflow-x-auto pb-2">
            {filters.map(f => (
                <MealTypeChip key={f.label} label={f.label} icon={f.icon} isActive={filter === f.label} onClick={() => setFilter(f.label)} />
            ))}
        </div>
      </div>
      
      {Object.keys(groupedByDate).length === 0 ? (
        <div className="text-center mt-20">
          <p className="text-gray-500">Chưa có bữa ăn nào được ghi lại.</p>
          <p className="text-gray-400 text-sm">Hãy qua tab "Chụp ảnh" để bắt đầu nhé!</p>
        </div>
      ) : (
        <div className="space-y-6 mt-4">
          {Object.entries(groupedByDate).map(([date, meals]) => (
            <div key={date}>
              <h2 className="font-semibold text-gray-600 mb-2">{date}</h2>
              <div className="space-y-4">
                {meals.map(meal => (
                  <div key={meal.id} className="bg-white p-3 rounded-xl shadow-md flex items-center space-x-4">
                    <img src={meal.imageUrl} alt={meal.name} className="w-20 h-20 rounded-lg object-cover" />
                    <div className="flex-1">
                      <p className="font-bold text-lg">{meal.name}</p>
                      <p className="text-sm text-gray-500">{meal.type}</p>
                      <p className="text-green-600 font-semibold">{meal.calories} cal</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default LogScreen;
