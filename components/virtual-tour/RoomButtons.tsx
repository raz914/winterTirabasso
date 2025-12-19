"use client"

import Image from 'next/image';
import { useState } from 'react';

interface RoomButtonsProps {
  onLocationClick: () => void;
  onMuteToggle: (isMuted: boolean) => void;
}

export default function RoomButtons({ onLocationClick, onMuteToggle }: RoomButtonsProps) {
  const [isMuted, setIsMuted] = useState(false);

  const handleMuteToggle = () => {
    const newMutedState = !isMuted;
    setIsMuted(newMutedState);
    onMuteToggle(newMutedState);
  };

  const buttons = [
    { 
      id: 'location', 
      icon: '/locationIcon.png', 
      alt: "Location",
      onClick: onLocationClick
    },
    { 
      id: 'sound', 
      icon: isMuted ? '/iconSpeakerMute.png' : '/iconSpeaker.png', 
      alt: isMuted ? "Unmute" : "Mute",
      onClick: handleMuteToggle
    },
  ];

  return (
    <div className="fixed top-1/2 -translate-y-1/2 z-50 flex flex-col -space-y-2">
      {buttons.map(({ id, icon, alt, onClick }) => (
        <button
          key={id}
          onClick={onClick}
          className="bg-transparent p-3 rounded-xl md:hover:bg-giorgio-green active:bg-giorgio-green transition-all duration-100 touch-manipulation"
          onTouchStart={(e) => {
            // Add touch feedback
            e.currentTarget.style.backgroundColor = '#4CAF50';
          }}
          onTouchEnd={(e) => {
            // Store reference to the element before setTimeout
            const element = e.currentTarget;
            // Remove touch feedback
            setTimeout(() => {
              if (element) {
                element.style.backgroundColor = 'transparent';
              }
            }, 150);
          }}
          onTouchCancel={(e) => {
            // Handle touch cancel
            if (e.currentTarget) {
              e.currentTarget.style.backgroundColor = 'transparent';
            }
          }}
        >
          <Image
            src={icon}
            alt={alt}
            width={40}
            height={40}
            className="w-10 h-10 transition-transform duration-100 md:hover:scale-110 active:scale-110 pointer-events-none"
          />
        </button>
      ))}
    </div>
  );
} 