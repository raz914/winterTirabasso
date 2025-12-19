"use client"

import Image from 'next/image';

interface MapPanelProps {
  isOpen: boolean;
  onClose: () => void;
  mapImage?: string;
  closeImage?: string;
}

export default function MapPanel({ 
  isOpen, 
  onClose, 
  mapImage = '/map.png', 
  closeImage = '/closeIcon.png' 
}: MapPanelProps) {
  return (
    <div
      className={`fixed top-0 right-0 h-full w-4/5 bg-white/20 backdrop-blur-sm shadow-2xl transform transition-all duration-500 ease-in-out z-50 ${
        isOpen ? "translate-x-0 opacity-100" : "translate-x-full opacity-0"
      } ${isOpen ? "animate-slide-in" : ""}`}
    >
      {/* Close button in top-right corner */}
      <button
        onClick={onClose}
        className="absolute top-4 right-4 w-10 h-10 p-1 rounded-xl bg-white/30 backdrop-blur-sm md:hover:bg-amber-100/50 active:bg-amber-100/50 transition-all duration-200 flex items-center justify-center z-50 touch-manipulation shadow-lg"
        onTouchStart={(e) => {
          e.currentTarget.style.backgroundColor = 'rgba(251, 191, 36, 0.15)';
        }}
        onTouchEnd={(e) => {
          const element = e.currentTarget;
          setTimeout(() => {
            if (element) {
              element.style.backgroundColor = 'rgba(255, 255, 255, 0.3)';
            }
          }, 150);
        }}
        onTouchCancel={(e) => {
          if (e.currentTarget) {
            e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.3)';
          }
        }}
      >
        <Image
          src={closeImage}
          alt="Close"
          width={40}
          height={40}
          className="w-full h-full object-contain transition-transform duration-200 md:hover:scale-110 active:scale-110 pointer-events-none filter brightness-0 opacity-70"
        />
      </button>

      {/* Content container */}
      <div className="w-full h-full flex items-center justify-center text-gray-800 bg-transparent">
        {/* Image with overlay */}
        <div className="relative w-full h-full flex items-center justify-center">
          {/* Image */}
          <Image
            src={mapImage}
            alt="Map"
            fill
            className="object-contain rounded-lg shadow-2xl"
          />

          {/* Overlay content */}
          <div className="absolute inset-0 flex flex-col items-center justify-center space-y-4 pointer-events-none">
            <p className="text-lg font-bold text-center bg-white/85 backdrop-blur-sm text-gray-800 px-4 py-2 rounded-lg shadow-lg pointer-events-auto">
              Via Giuseppe Mazzini, 145, 63822 Porto San Giorgio FM
            </p>

            <a
              href="https://g.co/kgs/xDfJ77b"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-amber-600/85 md:hover:bg-amber-700/85 active:bg-amber-700/85 backdrop-blur-sm font-forum text-white px-6 py-3 text-sm rounded-lg transition-all duration-200 md:hover:scale-105 active:scale-105 shadow-xl touch-manipulation pointer-events-auto"
            >
              OPEN GOOGLE MAP
            </a>
          </div>
        </div>
      </div>
    </div>
  );
} 