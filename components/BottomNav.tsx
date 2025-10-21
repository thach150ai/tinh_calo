import React from 'react';
import { Home, Camera, List, User, BookOpen } from 'lucide-react';
import type { Tab } from '../types';

interface BottomNavProps {
  activeTab: Tab;
  setActiveTab: (tab: Tab) => void;
}

const NavItem: React.FC<{
  label: string;
  icon: React.ReactNode;
  isActive: boolean;
  onClick: () => void;
}> = ({ label, icon, isActive, onClick }) => (
  <button
    onClick={onClick}
    className={`flex flex-col items-center justify-center w-full pt-2 pb-1 transition-colors duration-200 ${
      isActive ? 'text-green-600' : 'text-gray-500 hover:text-green-500'
    }`}
  >
    {icon}
    <span className="text-xs mt-1">{label}</span>
    {isActive && <div className="w-10 h-1 bg-green-600 rounded-full mt-1"></div>}
  </button>
);

const BottomNav: React.FC<BottomNavProps> = ({ activeTab, setActiveTab }) => {
  const navItems = [
    { id: 'dashboard', label: 'Tổng quan', icon: <Home size={24} /> },
    { id: 'camera', label: 'Chụp ảnh', icon: <Camera size={24} /> },
    { id: 'log', label: 'Nhật ký', icon: <List size={24} /> },
    { id: 'profile', label: 'Hồ sơ', icon: <User size={24} /> },
    { id: 'guide', label: 'Hướng dẫn', icon: <BookOpen size={24} /> },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 max-w-lg mx-auto bg-white border-t border-gray-200 shadow-lg rounded-t-2xl">
      <div className="flex justify-around items-center h-16">
        {navItems.map((item) => (
          <NavItem
            key={item.id}
            label={item.label}
            icon={item.icon}
            isActive={activeTab === item.id}
            onClick={() => setActiveTab(item.id as Tab)}
          />
        ))}
      </div>
    </nav>
  );
};

export default BottomNav;