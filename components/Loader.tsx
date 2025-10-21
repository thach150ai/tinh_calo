
import React from 'react';
import { UtensilsCrossed } from 'lucide-react';

interface LoaderProps {
  message?: string;
}

const Loader: React.FC<LoaderProps> = ({ message = 'Đang tải...' }) => {
  return (
    <div className="flex flex-col items-center justify-center p-8 space-y-4">
      <div className="animate-spin text-green-600">
        <UtensilsCrossed size={48} />
      </div>
      <p className="text-gray-600 font-medium">{message}</p>
    </div>
  );
};

export default Loader;
