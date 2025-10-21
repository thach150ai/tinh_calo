import React, { useState, useCallback, useEffect } from 'react';
import { Camera, Home, List, User as UserIcon } from 'lucide-react';

import type { UserProfile, Meal, Tab } from './types';
import { DEFAULT_USER_PROFILE } from './constants';

import BottomNav from './components/BottomNav';
import DashboardScreen from './components/DashboardScreen';
import CameraScreen from './components/CameraScreen';
import LogScreen from './components/LogScreen';
import ProfileScreen from './components/ProfileScreen';
import GuideScreen from './components/GuideScreen';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('camera');
  
  const [userProfile, setUserProfile] = useState<UserProfile>(() => {
    try {
      const savedProfile = localStorage.getItem('userProfile');
      return savedProfile ? JSON.parse(savedProfile) : DEFAULT_USER_PROFILE;
    } catch (error) {
      console.error("Failed to parse user profile from localStorage", error);
      return DEFAULT_USER_PROFILE;
    }
  });

  const [mealLog, setMealLog] = useState<Meal[]>(() => {
    try {
      const savedLog = localStorage.getItem('mealLog');
      if (savedLog) {
        // Must convert date strings back to Date objects
        return JSON.parse(savedLog).map((meal: any) => ({
          ...meal,
          date: new Date(meal.date),
        }));
      }
      return [];
    } catch (error) {
      console.error("Failed to parse meal log from localStorage", error);
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('userProfile', JSON.stringify(userProfile));
  }, [userProfile]);

  useEffect(() => {
    localStorage.setItem('mealLog', JSON.stringify(mealLog));
  }, [mealLog]);

  const handleLogMeal = useCallback((meal: Meal) => {
    const newMeal = { ...meal, id: Date.now() }; // Date is now set in CameraScreen
    setMealLog(prevLog => [newMeal, ...prevLog]);
    setActiveTab('log');
  }, []);

  const handleUpdateProfile = useCallback((profile: UserProfile) => {
    setUserProfile(profile);
    alert('Hồ sơ đã được cập nhật!');
  }, []);

  const renderScreen = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardScreen mealLog={mealLog} userProfile={userProfile} />;
      case 'camera':
        return <CameraScreen onLogMeal={handleLogMeal} userProfile={userProfile} />;
      case 'log':
        return <LogScreen mealLog={mealLog} />;
      case 'profile':
        return <ProfileScreen userProfile={userProfile} onUpdateProfile={handleUpdateProfile} />;
      case 'guide':
        return <GuideScreen />;
      default:
        return <CameraScreen onLogMeal={handleLogMeal} userProfile={userProfile} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800">
      <div className="container mx-auto max-w-lg p-0 pb-20">
        <main>{renderScreen()}</main>
      </div>
      <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} />
    </div>
  );
};

export default App;