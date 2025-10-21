import React from 'react';
import { Camera, Bot, BarChart3, User, CheckCircle } from 'lucide-react';

const GuideStep: React.FC<{ icon: React.ReactNode; title: string; description: string }> = ({ icon, title, description }) => (
  <div className="flex items-start space-x-4">
    <div className="flex-shrink-0 w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center">
      {icon}
    </div>
    <div>
      <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
      <p className="text-gray-600">{description}</p>
    </div>
  </div>
);

const GuideScreen: React.FC = () => {
  return (
    <div className="p-4 animate-fade-in">
      <header className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Hướng dẫn sử dụng</h1>
        <p className="text-gray-500">Khai thác tối đa sức mạnh của ứng dụng AI!</p>
      </header>

      <div className="space-y-8">
        <GuideStep
          icon={<Camera size={24} />}
          title="Bước 1: Chụp ảnh bữa ăn"
          description="Sử dụng tab 'Chụp ảnh' để tải lên hoặc chụp một bức ảnh rõ nét, bao quát toàn bộ các món ăn và đồ uống trong bữa ăn của bạn. Ảnh càng rõ, AI nhận diện càng chính xác."
        />
        <GuideStep
          icon={<Bot size={24} />}
          title="Bước 2: AI Phân tích"
          description="Hệ thống AI Gemini sẽ tự động phân tích hình ảnh, nhận diện từng món ăn, ước tính calo, thành phần dinh dưỡng (macros) và đưa ra các lời khuyên hữu ích."
        />
        <GuideStep
          icon={<CheckCircle size={24} />}
          title="Bước 3: Tùy chỉnh và Lưu"
          description="Sau khi có kết quả, bạn có thể chọn lại loại bữa ăn (sáng, trưa, tối...) và thời gian ăn uống cho chính xác. Khi đã hài lòng, nhấn 'Lưu vào Nhật ký' để theo dõi."
        />
        <GuideStep
          icon={<BarChart3 size={24} />}
          title="Bước 4: Theo dõi tiến độ"
          description="Tab 'Nhật ký' lưu lại lịch sử ăn uống của bạn. Tab 'Tổng quan' cung cấp biểu đồ và thống kê trực quan về lượng calo hàng ngày, hàng tuần, cùng các gợi ý thông minh."
        />
        <GuideStep
          icon={<User size={24} />}
          title="Bước 5: Cá nhân hóa trải nghiệm"
          description="Đừng quên cập nhật cân nặng, mục tiêu và các thông tin dị ứng trong tab 'Hồ sơ'. Dữ liệu càng chính xác, lời khuyên và cảnh báo AI đưa ra càng phù hợp với bạn."
        />
      </div>
      
      <div className="mt-8 text-center p-4 bg-green-50 rounded-lg">
          <p className="font-semibold text-green-800">Chúc bạn có một hành trình dinh dưỡng hiệu quả và thú vị!</p>
      </div>
    </div>
  );
};

export default GuideScreen;