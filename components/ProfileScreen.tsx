
import React, { useState } from 'react';
import type { UserProfile, Goal, ActivityLevel } from '../types';

interface ProfileScreenProps {
  userProfile: UserProfile;
  onUpdateProfile: (profile: UserProfile) => void;
}

const ProfileScreen: React.FC<ProfileScreenProps> = ({ userProfile, onUpdateProfile }) => {
  const [profile, setProfile] = useState<UserProfile>(userProfile);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setProfile(prev => ({ ...prev, [name]: name === 'height' || name === 'weight' ? Number(value) : value }));
  };

  const handleAllergiesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const allergies = e.target.value.split(',').map(s => s.trim()).filter(Boolean);
    setProfile(prev => ({ ...prev, allergies }));
  };
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile(profile);
  };

  return (
    <div className="p-4">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Hồ sơ Cá nhân</h1>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="weight" className="block text-sm font-medium text-gray-700">Cân nặng (kg)</label>
            <input type="number" name="weight" id="weight" value={profile.weight} onChange={handleInputChange} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500" />
          </div>
          <div>
            <label htmlFor="height" className="block text-sm font-medium text-gray-700">Chiều cao (cm)</label>
            <input type="number" name="height" id="height" value={profile.height} onChange={handleInputChange} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500" />
          </div>
        </div>

        <div>
          <label htmlFor="goal" className="block text-sm font-medium text-gray-700">Mục tiêu</label>
          <select name="goal" id="goal" value={profile.goal} onChange={handleInputChange} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500">
            <option value="giảm cân">Giảm cân</option>
            <option value="duy trì">Duy trì cân nặng</option>
            <option value="tăng cơ">Tăng cơ</option>
          </select>
        </div>

        <div>
          <label htmlFor="activityLevel" className="block text-sm font-medium text-gray-700">Mức độ hoạt động</label>
          <select name="activityLevel" id="activityLevel" value={profile.activityLevel} onChange={handleInputChange} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500">
            <option value="ít vận động">Ít vận động (làm việc văn phòng)</option>
            <option value="vận động nhẹ">Vận động nhẹ (1-3 ngày/tuần)</option>
            <option value="vận động vừa">Vận động vừa (3-5 ngày/tuần)</option>
            <option value="rất năng động">Rất năng động (6-7 ngày/tuần)</option>
          </select>
        </div>

        <div>
          <label htmlFor="allergies" className="block text-sm font-medium text-gray-700">Dị ứng (cách nhau bởi dấu phẩy)</label>
          <input type="text" name="allergies" id="allergies" value={profile.allergies.join(', ')} onChange={handleAllergiesChange} placeholder="ví dụ: hải sản, đậu phộng" className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500" />
        </div>
        
        <button type="submit" className="w-full bg-green-600 text-white font-bold py-3 px-4 rounded-xl hover:bg-green-700 transition-colors duration-300 shadow-md">
          Lưu thay đổi
        </button>
      </form>
    </div>
  );
};

export default ProfileScreen;
