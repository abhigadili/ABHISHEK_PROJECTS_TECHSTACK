import React, { useState, useEffect } from 'react';

interface LogoProps {
  isExpanded: boolean;
}

export function Logo({ isExpanded }: LogoProps) {
  const [shortLogoLoaded, setShortLogoLoaded] = useState(false);
  const [fullLogoLoaded, setFullLogoLoaded] = useState(false);

  return (
    <div className="h-16 flex items-center border-b border-surface-container-highest overflow-hidden">
      <div className="flex-1 relative w-full">
        {/* Short Logo - Always load first */}
        <div
          className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[56px] transition-opacity duration-300 ease-out ${
            !isExpanded ? 'opacity-100' : 'opacity-0'
          } group-hover/nav:opacity-0`}
        >
          {!shortLogoLoaded ? (
            <div className="flex items-center justify-center w-[56px] h-[56px]">
              <span className="text-xl font-bold text-primary">R</span>
            </div>
          ) : null}
          <img
            src="/assets/image/rcx-short.webp"
            alt="ReactorCX Icon"
            width="56"
            height="56"
            className={`w-[56px] h-[56px] ${shortLogoLoaded ? 'visible' : 'invisible'}`}
            onLoad={() => setShortLogoLoaded(true)}
            style={{ objectFit: 'contain' }}
          />
        </div>

        {/* Full Logo - Load after short logo */}
        <div
          className={`absolute top-1/2 left-4 -translate-y-1/2 max-w-[200px] transition-opacity duration-300 ease-out ${
            isExpanded ? 'opacity-100' : 'opacity-0'
          } group-hover/nav:opacity-100`}
        >
          {!fullLogoLoaded ? (
            <div className="flex items-center justify-center h-10">
              <span className="text-xl font-bold text-primary">ReactorCX</span>
            </div>
          ) : null}
          <img
            src="/assets/image/rcx-full.png"
            alt="ReactorCX Full Logo"
            width="200"
            height="40"
            className={`max-w-[200px] ${fullLogoLoaded ? 'visible' : 'invisible'}`}
            onLoad={() => setFullLogoLoaded(true)}
            style={{ objectFit: 'contain' }}
          />
        </div>
      </div>
    </div>
  );
} 