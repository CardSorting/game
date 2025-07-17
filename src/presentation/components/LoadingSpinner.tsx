'use client';

import React, { useState, useEffect } from 'react';

interface LoadingSpinnerProps {
  message?: string;
  className?: string;
  progress?: number;
  showProgress?: boolean;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ 
  message = "Loading...", 
  className = "",
  progress = 0,
  showProgress = false
}) => {
  const [dots, setDots] = useState('');
  const [animationProgress, setAnimationProgress] = useState(0);
  
  useEffect(() => {
    const interval = setInterval(() => {
      setDots(prev => prev.length >= 3 ? '' : prev + '.');
    }, 500);
    
    return () => clearInterval(interval);
  }, []);
  
  useEffect(() => {
    if (showProgress) {
      const interval = setInterval(() => {
        setAnimationProgress(prev => (prev + 1) % 100);
      }, 50);
      return () => clearInterval(interval);
    }
  }, [showProgress]);
  
  const displayProgress = showProgress ? progress : animationProgress;
  
  return (
    <div className={`text-center py-12 ${className}`} role="status" aria-live="polite">
      <div className="relative w-20 h-20 mx-auto mb-6">
        {/* Outer ring */}
        <div className="absolute inset-0 border-4 border-purple-200 dark:border-purple-800 rounded-full"></div>
        
        {/* Spinning ring */}
        <div className="absolute inset-0 border-4 border-purple-600 dark:border-purple-400 rounded-full border-t-transparent animate-spin"></div>
        
        {/* Inner glow effect */}
        <div className="absolute inset-1 bg-gradient-to-br from-purple-500 via-pink-500 to-purple-600 rounded-full animate-pulse opacity-20"></div>
        
        {/* Center icon */}
        <div className="absolute inset-3 bg-gradient-to-br from-purple-500 to-pink-600 rounded-full flex items-center justify-center shadow-lg">
          <svg className="w-7 h-7 text-white" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
            <path fillRule="evenodd" d="M3 5a2 2 0 012-2h10a2 2 0 012 2v8a2 2 0 01-2 2h-2.22l.123.489.804.804A1 1 0 0113 18H7a1 1 0 01-.707-1.707l.804-.804L7.22 15H5a2 2 0 01-2-2V5zm5.771 7H5V5h10v7H8.771z" clipRule="evenodd" />
          </svg>
        </div>
        
        {/* Progress ring */}
        {showProgress && (
          <svg className="absolute inset-0 w-full h-full transform -rotate-90" aria-hidden="true">
            <circle
              cx="50%"
              cy="50%"
              r="36"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeDasharray={`${displayProgress * 2.26} 226`}
              className="text-green-500 transition-all duration-300"
            />
          </svg>
        )}
      </div>
      
      <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
        Loading Emulator
      </h3>
      
      <p className="text-gray-600 dark:text-gray-400 mb-4">
        {message}{dots}
      </p>
      
      {showProgress && (
        <div className="w-72 max-w-full mx-auto mb-4">
          <div className="flex justify-between text-sm text-gray-500 dark:text-gray-400 mb-2">
            <span>Progress</span>
            <span>{Math.round(displayProgress)}%</span>
          </div>
          <div className="w-full h-3 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-purple-500 via-pink-500 to-purple-600 rounded-full transition-all duration-300 ease-out"
              style={{ width: `${displayProgress}%` }}
            />
          </div>
        </div>
      )}
      
      {!showProgress && (
        <div className="w-64 h-2 bg-gray-200 dark:bg-gray-700 rounded-full mx-auto mt-4 overflow-hidden">
          <div className="h-full bg-gradient-to-r from-purple-500 to-pink-600 rounded-full animate-pulse"></div>
        </div>
      )}
      
      {/* Accessibility text */}
      <span className="sr-only">Loading emulator, please wait...</span>
    </div>
  );
};