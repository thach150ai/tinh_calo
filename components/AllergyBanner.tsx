import React from 'react';
import { AlertTriangle } from 'lucide-react';

interface AllergyBannerProps {
  allergies: string[];
}

const AllergyBanner: React.FC<AllergyBannerProps> = ({ allergies }) => {
  if (!allergies || allergies.length === 0) {
    return null;
  }

  return (
    <div className="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-800 p-3 rounded-r-lg shadow-sm mb-4 flex items-start">
      <AlertTriangle size={20} className="mr-3 mt-0.5 flex-shrink-0" />
      <div>
        <h3 className="font-bold text-sm">Lưu ý dị ứng</h3>
        <p className="text-xs">
          Hệ thống sẽ cảnh báo nếu phát hiện: <span className="font-semibold capitalize">{allergies.join(', ')}</span>.
        </p>
      </div>
    </div>
  );
};

export default AllergyBanner;
