"use client"

import Image from 'next/image';

export default function Header() {
  const handleLogoClick = () => {
    // Replace with your desired URL
    window.open('https://www.tirabasso.com/', '_blank');
  };

  return (
    <div className="absolute top-0 left-0 w-full z-40 flex items-center p-3 pointer-events-none">
      <button 
        onClick={handleLogoClick}
        className="cursor-pointer hover:opacity-80 transition-opacity pointer-events-auto"
        aria-label="Visit website"
      >
        <Image 
          src="/logo/tira.png" 
          alt="Logo" 
          width={168} 
          height={168}
          className="h-28 w-28 sm:h-32 sm:w-32 md:h-40 md:w-40" 
        />
      </button>
    </div>
  );
} 