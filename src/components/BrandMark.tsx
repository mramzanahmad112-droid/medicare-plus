import { useState } from 'react';
import { Activity, Pill, Stethoscope } from 'lucide-react';
import type { ProductType } from '../types';

export function MediCareLogoMark({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="20"
        y="3.5"
        width="23.33"
        height="23.33"
        rx="5.5"
        transform="rotate(45 20 3.5)"
        stroke="#0B74C4"
        strokeWidth="3.4"
      />
      <path
        d="M14.5 14.5C17.2 17.2 17.2 22.8 14.5 25.5"
        stroke="#0E9F58"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M25.5 14.5C22.8 17.2 22.8 22.8 25.5 25.5"
        stroke="#0E9F58"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

interface ProductImageProps {
  src: string;
  alt: string;
  type: ProductType;
  className?: string;
}

export function ResilientProductImage({ src, alt, type, className = '' }: ProductImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`w-full h-full bg-gradient-to-br from-[#EEF6FB] via-[#F7FAFC] to-[#E6F6EE] flex flex-col items-center justify-center p-6 text-center ${className}`}
      >
        <div className="w-12 h-12 rounded-xl bg-white border border-[#E2ECF3] flex items-center justify-center text-[#0B74C4] mb-3">
          {type === 'medicine' ? (
            <Pill className="w-6 h-6 text-[#0E9F58]" />
          ) : type === 'equipment' ? (
            <Stethoscope className="w-6 h-6 text-[#0B74C4]" />
          ) : (
            <Activity className="w-6 h-6 text-[#0B74C4]" />
          )}
        </div>
        <span className="text-xs font-medium text-[#3E566E] line-clamp-2 max-w-[180px]">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`w-full h-full object-cover ${className}`}
    />
  );
}
