'use client';

import React from 'react';

interface ErrorDisplayProps {
  error: string;
  onRetry?: () => void;
  onLoadManually?: () => void;
  className?: string;
}

export const ErrorDisplay: React.FC<ErrorDisplayProps> = ({
  error,
  onRetry,
  onLoadManually,
  className = ""
}) => {
  return (
    <div className={`w-full max-w-4xl mx-auto ${className}`}>
      <div className="flex flex-col items-center p-6 border border-red-300 rounded-2xl bg-red-50">
        <div className="w-16 h-16 bg-red-500 rounded-full flex items-center justify-center mb-4">
          <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" clipRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" />
          </svg>
        </div>
        <h3 className="text-xl font-bold text-red-800 mb-2">Error Occurred</h3>
        <p className="text-red-600 mb-4 text-center">{error}</p>
        
        <div className="flex flex-col sm:flex-row gap-3">
          {onRetry && (
            <button 
              onClick={onRetry}
              className="px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors duration-200"
            >
              Retry
            </button>
          )}
          {onLoadManually && (
            <button
              onClick={onLoadManually}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200"
            >
              Load ROM Manually
            </button>
          )}
        </div>
      </div>
    </div>
  );
};