import React from 'react';
import type { Meal } from '../types';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { AlertTriangle, Lightbulb, List } from 'lucide-react';

interface MealCardProps {
  meal: Meal;
}

const COLORS = ['#16a34a', '#facc15', '#ef4444']; // Protein, Carbs, Fat

const MealCard: React.FC<MealCardProps> = ({ meal }) => {
  const pieData = [
    { name: 'Protein', value: meal.macros.protein },
    { name: 'Carbs', value: meal.macros.carbs },
    { name: 'Fat', value: meal.macros.fat },
  ];

  return (
    <div className="bg-white rounded-2xl shadow-lg p-5 border border-gray-200">
      <h2 className="text-2xl font-bold text-center mb-1">{meal.name}</h2>
      <p className="text-center text-gray-500 mb-4">{meal.portion}</p>
      
      <div className="text-center mb-4">
        <span className="text-5xl font-bold text-green-600">{meal.calories}</span>
        <span className="text-lg text-gray-600 ml-1">calo</span>
      </div>

      <div className="grid grid-cols-2 gap-4 items-center mb-4">
        <div className="h-32">
          <ResponsiveContainer>
            <PieChart>
              <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={30} outerRadius={50} paddingAngle={5}>
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="text-sm space-y-2">
          <p><span className="font-bold text-green-600">{meal.macros.protein}g</span> Protein</p>
          <p><span className="font-bold text-yellow-500">{meal.macros.carbs}g</span> Carbohydrate</p>
          <p><span className="font-bold text-red-500">{meal.macros.fat}g</span> Chất béo</p>
        </div>
      </div>
      
      <div className="space-y-4 mt-6">
        {meal.items && meal.items.length > 0 && (
          <div>
            <div className="flex items-center mb-2">
              <List size={20} className="text-gray-600 mr-2"/>
              <h3 className="font-bold text-lg text-gray-800">Chi tiết bữa ăn</h3>
            </div>
            <div className="space-y-3 border-t border-gray-200 pt-3">
              {meal.items.map((item, index) => (
                <div key={index} className="text-sm p-2 bg-gray-50/80 rounded-lg">
                   <div className="flex justify-between items-start">
                      <div className="flex-1 pr-2">
                        <p className="font-semibold text-gray-800">{item.name}</p>
                        <p className="text-gray-500 text-xs">{item.portion}</p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="font-semibold text-green-600">{item.calories} cal</p>
                      </div>
                   </div>
                   <div className="flex justify-end space-x-3 text-xs text-gray-500 mt-1 font-medium">
                        <span className="text-green-600">P: {item.macros.protein}g</span>
                        <span className="text-yellow-500">C: {item.macros.carbs}g</span>
                        <span className="text-red-500">F: {item.macros.fat}g</span>
                   </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {meal.allergyWarning && (
          <div className="bg-red-100 border-l-4 border-red-500 text-red-800 p-3 rounded-r-lg flex items-start">
              <AlertTriangle size={20} className="mr-3 mt-0.5 flex-shrink-0" />
              <div>
                  <h3 className="font-bold">Cảnh báo Dị ứng!</h3>
                  <p className="text-sm">{meal.allergyWarning}</p>
              </div>
          </div>
        )}

        <div className="bg-green-50 border-l-4 border-green-500 text-green-800 p-3 rounded-r-lg flex items-start">
          <Lightbulb size={20} className="mr-3 mt-0.5 flex-shrink-0" />
          <div>
            <h3 className="font-bold">Tư vấn từ Gemini</h3>
            <p className="text-sm">{meal.advice}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MealCard;