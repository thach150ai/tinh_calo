import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Camera, Upload, X, Clock, Utensils } from 'lucide-react';
import type { Meal, UserProfile } from '../types';
import { analyzeImage } from '../services/geminiService';
import MealCard from './MealCard';
import Loader from './Loader';
import AllergyBanner from './AllergyBanner';

interface CameraScreenProps {
  onLogMeal: (meal: Meal) => void;
  userProfile: UserProfile;
}

type MealType = Meal['type'];
const mealTypes: MealType[] = ['Bữa sáng', 'Bữa trưa', 'Bữa tối', 'Bữa phụ'];

const MealTypeChip: React.FC<{label: MealType, isActive: boolean, onClick: () => void}> = ({ label, isActive, onClick }) => (
    <button onClick={onClick} className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all duration-200 ${isActive ? 'bg-green-600 text-white shadow' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}>
        {label}
    </button>
);

const CameraScreen: React.FC<CameraScreenProps> = ({ onLogMeal, userProfile }) => {
  const [image, setImage] = useState<string | null>(null);
  const [analyzedMeal, setAnalyzedMeal] = useState<Meal | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedMealType, setSelectedMealType] = useState<MealType>('Bữa trưa');
  const [selectedTime, setSelectedTime] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (analyzedMeal) {
      setSelectedMealType(analyzedMeal.type);
      // Format date to HH:mm for the time input
      const date = new Date(analyzedMeal.date);
      const hours = String(date.getHours()).padStart(2, '0');
      const minutes = String(date.getMinutes()).padStart(2, '0');
      setSelectedTime(`${hours}:${minutes}`);
    }
  }, [analyzedMeal]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
        analyze(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };
  
  const analyze = useCallback(async (base64Image: string) => {
    setIsLoading(true);
    setAnalyzedMeal(null);
    try {
      const result = await analyzeImage(base64Image, userProfile.allergies);
      setAnalyzedMeal(result);
    } catch (error) {
      console.error("Analysis failed:", error);
      alert("Không thể phân tích hình ảnh. Vui lòng thử lại.");
    } finally {
      setIsLoading(false);
    }
  }, [userProfile.allergies]);


  const handleCameraClick = () => {
    fileInputRef.current?.click();
  };
  
  const handleReset = () => {
      setImage(null);
      setAnalyzedMeal(null);
      setIsLoading(false);
      if(fileInputRef.current) {
        fileInputRef.current.value = "";
      }
  }

  const handleLogClick = () => {
    if (analyzedMeal) {
      const [hours, minutes] = selectedTime.split(':');
      const logDate = new Date(analyzedMeal.date);
      logDate.setHours(parseInt(hours, 10), parseInt(minutes, 10));

      const mealToLog: Meal = {
        ...analyzedMeal,
        type: selectedMealType,
        date: logDate,
      };
      onLogMeal(mealToLog);
      handleReset();
    }
  };

  return (
    <div className="p-4 min-h-screen bg-white rounded-lg shadow-md">
      <AllergyBanner allergies={userProfile.allergies} />
      {!image && (
        <div className="flex flex-col items-center justify-center h-[70vh]">
          <h1 className="text-2xl font-bold text-green-700 mb-2">AI nhận diện món ăn, tính calo tức thì</h1>
          <p className="text-gray-600 mb-8 text-center">Chụp ảnh bữa ăn của bạn để phân tích dinh dưỡng</p>
          <div 
            onClick={handleCameraClick} 
            className="w-64 h-64 border-4 border-dashed border-gray-300 rounded-2xl flex flex-col items-center justify-center cursor-pointer hover:border-green-500 hover:bg-green-50 transition-all duration-300"
          >
            <Camera size={64} className="text-gray-400 mb-4" />
            <span className="text-gray-500 font-semibold">Nhấn để chụp hoặc tải ảnh</span>
          </div>
          <p className="text-sm text-gray-400 mt-8">Hãy chụp ảnh bữa đầu tiên của bạn 🍽️</p>
          <input
            type="file"
            accept="image/*"
            ref={fileInputRef}
            onChange={handleFileChange}
            className="hidden"
          />
        </div>
      )}

      {image && (
        <div className="relative">
            <button onClick={handleReset} className="absolute top-2 right-2 bg-black/50 text-white rounded-full p-2 z-10">
                <X size={20} />
            </button>
            <img src={image} alt="Bữa ăn đã chụp" className="w-full rounded-xl shadow-lg mb-4" />
            
            {isLoading && <Loader message="AI đang phân tích..." />}
            
            {analyzedMeal && (
                <div className="animate-fade-in space-y-4">
                    <MealCard meal={analyzedMeal} />

                    <div className="bg-gray-100 p-4 rounded-xl space-y-4 border">
                        <div>
                           <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                                <Utensils size={16} className="mr-2"/>
                                Phân loại bữa ăn
                           </label>
                           <div className="flex flex-wrap gap-2">
                                {mealTypes.map(type => (
                                    <MealTypeChip key={type} label={type} isActive={selectedMealType === type} onClick={() => setSelectedMealType(type)} />
                                ))}
                           </div>
                        </div>
                        <div>
                            <label htmlFor="mealTime" className="flex items-center text-sm font-medium text-gray-700 mb-2">
                                <Clock size={16} className="mr-2"/>
                                Thời gian ăn
                            </label>
                            <input 
                                type="time" 
                                id="mealTime"
                                value={selectedTime}
                                onChange={(e) => setSelectedTime(e.target.value)}
                                className="w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
                            />
                        </div>
                    </div>

                    <button 
                        onClick={handleLogClick}
                        className="w-full bg-green-600 text-white font-bold py-3 px-4 rounded-xl hover:bg-green-700 transition-colors duration-300 shadow-md"
                    >
                        Lưu vào Nhật ký
                    </button>
                </div>
            )}
        </div>
      )}
    </div>
  );
};

export default CameraScreen;