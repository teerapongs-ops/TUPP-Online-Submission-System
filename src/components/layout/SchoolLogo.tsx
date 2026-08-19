import React, { useState } from 'react';

export const SCHOOL_LOGO_URL = 'https://img2.pic.in.th/Gemini_Generated_Image_wa5su6wa5su6wa5s.png';

export const SchoolLogo: React.FC<{ 
  size?: 'sm' | 'md' | 'lg' | 'xl'; 
  showText?: boolean; 
  light?: boolean;
  className?: string;
}> = ({
  size = 'md',
  showText = true,
  light = false,
  className = '',
}) => {
  const [imageError, setImageError] = useState(false);

  const sizeMap = {
    sm: 'w-8 h-8',
    md: 'w-11 h-11',
    lg: 'w-16 h-16',
    xl: 'w-20 h-20',
  };

  return (
    <div className={`flex items-center gap-3 select-none ${className}`}>
      <div className={`relative flex items-center justify-center ${sizeMap[size]} flex-shrink-0`}>
        {!imageError ? (
          <img
            src={SCHOOL_LOGO_URL}
            alt="ตราโรงเรียนเตรียมอุดมศึกษาสุวรรณภูมิ"
            referrerPolicy="no-referrer"
            onError={() => setImageError(true)}
            className="w-full h-full object-contain filter drop-shadow-xs transition-transform hover:scale-105"
          />
        ) : (
          /* Fallback Stylized Phra Kiao badge */
          <div className="w-full h-full bg-white rounded-xl shadow-xs border border-red-200 flex items-center justify-center text-red-800 font-bold text-base">
            ตอ
          </div>
        )}
      </div>

      {showText && (
        <div className="flex flex-col">
          <span className={`font-bold tracking-tight leading-tight ${light ? 'text-white' : 'text-gray-900'} ${size === 'lg' || size === 'xl' ? 'text-lg' : 'text-sm sm:text-base'}`}>
            รร.เตรียมอุดมศึกษาสุวรรณภูมิ
          </span>
          <span className={`text-xs font-medium leading-tight ${light ? 'text-red-200' : 'text-red-700'}`}>
            ต.อ.พ.ภ. • ระบบส่งงานวิชาการออนไลน์
          </span>
        </div>
      )}
    </div>
  );
};

