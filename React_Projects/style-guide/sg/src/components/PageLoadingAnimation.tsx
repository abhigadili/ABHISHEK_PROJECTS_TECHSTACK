import { Box, Code, Layers, Loader2, Palette, Zap } from 'lucide-react';
import React, { useEffect, useState } from 'react';

import { Logo } from './layout/Logo';

interface PageLoadingAnimationProps {
  isLoading: boolean;
  message?: string;
  showProgress?: boolean;
  progress?: number;
}

const PageLoadingAnimation: React.FC<PageLoadingAnimationProps> = ({
  isLoading,
  message = 'Loading ReactorCX Design System...',
  showProgress = true,
  progress = 0
}) => {
  const [dots, setDots] = useState('');
  const [currentIcon, setCurrentIcon] = useState(0);
  const [fadeOut, setFadeOut] = useState(false);

  const icons = [
    { icon: Palette, color: 'text-[--md-sys-color-primary]', label: 'Design' },
    { icon: Code, color: 'text-[--md-sys-color-secondary]', label: 'Code' },
    { icon: Box, color: 'text-[--md-sys-color-tertiary]', label: 'Components' },
    { icon: Layers, color: 'text-[--md-sys-color-error]', label: 'System' },
    { icon: Zap, color: 'text-[--md-sys-color-warning]', label: 'Performance' }
  ];

  // Animated dots
  useEffect(() => {
    if (!isLoading) return;

    const interval = setInterval(() => {
      setDots(prev => prev.length >= 3 ? '' : prev + '.');
    }, 500);

    return () => clearInterval(interval);
  }, [isLoading]);

  // Rotating icons
  useEffect(() => {
    if (!isLoading) return;

    const interval = setInterval(() => {
      setCurrentIcon(prev => (prev + 1) % icons.length);
    }, 800);

    return () => clearInterval(interval);
  }, [isLoading, icons.length]);

  // Fade out animation
  useEffect(() => {
    if (!isLoading) {
      setFadeOut(true);
      const timer = setTimeout(() => {
        setFadeOut(false);
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [isLoading]);

  if (!isLoading && !fadeOut) return null;

  return (
    <div className={`fixed inset-0 z-[9999] bg-[--md-sys-color-surface] transition-opacity duration-300 ${fadeOut ? 'opacity-0' : 'opacity-100'
      }`}>
      {/* Background Pattern */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[--md-sys-color-primary-container] via-transparent to-[--md-sys-color-secondary-container] opacity-10" />
        <div className="absolute inset-0 bg-[--md-sys-color-surface-container] opacity-5" style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, var(--md-sys-color-outline-variant) 1px, transparent 0)`,
          backgroundSize: '20px 20px'
        }} />
      </div>

      {/* Main Content */}
      <div className="relative flex flex-col items-center justify-center min-h-screen p-8">
        {/* Logo/Brand Section */}
        <div className="mb-12 text-center">
          <div className="flex items-center justify-center mb-6">
            <div className="relative">
              {/* Rotating Icon */}
              <div className="relative w-16 h-16 mb-4">
                {icons.map((iconData, index) => (
                  <div
                    key={index}
                    className={`absolute inset-0 flex items-center justify-center transition-all duration-500 ${index === currentIcon ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
                      }`}
                  >
                    <iconData.icon className={`w-8 h-8 ${iconData.color}`} />
                  </div>
                ))}
              </div>

              {/* Pulsing Ring */}
              <div className="absolute inset-0 rounded-full border-2 border-[--md-sys-color-primary] animate-ping opacity-20" />
              <div className="absolute inset-0 rounded-full border-2 border-[--md-sys-color-primary] animate-pulse opacity-40" />
            </div>
          </div>

          {/* Brand Logo */}
          <div className="flex justify-center mb-4">
            <Logo isExpanded={true} />
          </div>
          <p className="text-sm text-[--md-sys-color-on-surface-variant]">
            Design System
          </p>
        </div>

        {/* Loading Message */}
        <div className="text-center mb-8">
          <p className="text-lg text-[--md-sys-color-on-surface] font-medium">
            {message}
            <span className="inline-block w-4 text-left">{dots}</span>
          </p>
          <p className="text-sm text-[--md-sys-color-on-surface-variant] mt-2">
            {icons[currentIcon].label} • {icons[(currentIcon + 1) % icons.length].label} • {icons[(currentIcon + 2) % icons.length].label}
          </p>
        </div>

        {/* Progress Bar */}
        {showProgress && (
          <div className="w-full max-w-md mb-8">
            <div className="flex justify-between text-sm text-[--md-sys-color-on-surface-variant] mb-2">
              <span>Loading</span>
              <span>{Math.round(progress)}%</span>
            </div>
            <div className="w-full bg-[--md-sys-color-surface-container] rounded-full h-2 overflow-hidden">
              <div
                className="h-full bg-[--md-sys-color-primary] rounded-full transition-all duration-300 ease-out"
                style={{ width: `${progress}%` }}
              >
                <div className="h-full bg-gradient-to-r from-transparent via-white to-transparent opacity-30 animate-pulse" />
              </div>
            </div>
          </div>
        )}

        {/* Animated Elements */}
        <div className="flex items-center space-x-4">
          {/* Spinning Loader */}
          <div className="relative">
            <Loader2 className="w-6 h-6 text-[--md-sys-color-primary] animate-spin" />
            <div className="absolute inset-0 rounded-full border-2 border-[--md-sys-color-primary] animate-ping opacity-20" />
          </div>

          {/* Dots Animation */}
          <div className="flex space-x-1">
            {[0, 1, 2].map((index) => (
              <div
                key={index}
                className="w-2 h-2 bg-[--md-sys-color-primary] rounded-full animate-bounce"
                style={{
                  animationDelay: `${index * 0.1}s`,
                  animationDuration: '1s'
                }}
              />
            ))}
          </div>
        </div>

        {/* Bottom Info */}
        <div className="absolute bottom-8 left-8 right-8 text-center">
          <p className="text-xs text-[--md-sys-color-on-surface-variant]">
            Built with Material Design 3 • React MUI • TypeScript
          </p>
        </div>
      </div>

      {/* Corner Decorations */}
      <div className="absolute top-8 left-8 w-16 h-16 border-l-2 border-t-2 border-[--md-sys-color-primary] rounded-tl-lg opacity-30" />
      <div className="absolute top-8 right-8 w-16 h-16 border-r-2 border-t-2 border-[--md-sys-color-secondary] rounded-tr-lg opacity-30" />
      <div className="absolute bottom-8 left-8 w-16 h-16 border-l-2 border-b-2 border-[--md-sys-color-tertiary] rounded-bl-lg opacity-30" />
      <div className="absolute bottom-8 right-8 w-16 h-16 border-r-2 border-b-2 border-[--md-sys-color-error] rounded-br-lg opacity-30" />
    </div>
  );
};

export default PageLoadingAnimation; 