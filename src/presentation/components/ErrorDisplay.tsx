'use client';

import React, { useState, useEffect } from 'react';

interface ErrorDisplayProps {
  error: string;
  onRetry?: () => void;
  onLoadManually?: () => void;
  className?: string;
  retryAttempts?: number;
}

export const ErrorDisplay: React.FC<ErrorDisplayProps> = ({
  error,
  onRetry,
  onLoadManually,
  className = "",
  retryAttempts = 0
}) => {
  const [isRetrying, setIsRetrying] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  
  const handleRetry = async () => {
    setIsRetrying(true);
    try {
      await onRetry?.();
    } finally {
      setIsRetrying(false);
    }
  };
  
  const getErrorIcon = () => {
    if (error.toLowerCase().includes('network') || error.toLowerCase().includes('fetch')) {
      return (
        <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
          <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zM3 10a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H4a1 1 0 01-1-1v-6zM14 9a1 1 0 00-1 1v6a1 1 0 001 1h2a1 1 0 001-1v-6a1 1 0 00-1-1h-2z" clipRule="evenodd" />
        </svg>
      );
    }
    
    return (
      <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
        <path fillRule="evenodd" clipRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" />
      </svg>
    );
  };
  
  const getErrorType = () => {
    const errorLower = error.toLowerCase();
    if (errorLower.includes('network') || errorLower.includes('fetch')) return 'Network Error';
    if (errorLower.includes('file') || errorLower.includes('rom')) return 'File Error';
    if (errorLower.includes('emulator') || errorLower.includes('init')) return 'Emulator Error';
    return 'Unknown Error';
  };
  
  return (
    <div className={`w-full max-w-4xl mx-auto ${className}`} role="alert" aria-live="assertive">
      <div className="flex flex-col items-center p-8 border border-red-300 dark:border-red-700 rounded-2xl bg-gradient-to-br from-red-50 to-red-100 dark:from-red-900/20 dark:to-red-800/20 shadow-lg">
        {/* Error Icon */}
        <div className="relative mb-6">
          <div className="w-20 h-20 bg-gradient-to-br from-red-500 to-red-600 rounded-full flex items-center justify-center shadow-xl">
            {getErrorIcon()}
          </div>
          <div className="absolute -top-1 -right-1 w-6 h-6 bg-yellow-400 rounded-full flex items-center justify-center">
            <span className="text-yellow-800 text-xs font-bold">!</span>
          </div>
        </div>
        
        {/* Error Content */}
        <div className="text-center max-w-md">
          <h3 className="text-2xl font-bold text-red-800 dark:text-red-200 mb-2">
            {getErrorType()}
          </h3>
          
          <p className="text-red-700 dark:text-red-300 mb-6 leading-relaxed">
            {error}
          </p>
          
          {retryAttempts > 0 && (
            <div className="text-sm text-red-600 dark:text-red-400 mb-4">
              Retry attempts: {retryAttempts}
            </div>
          )}
        </div>
        
        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 w-full max-w-sm">
          {onRetry && (
            <button 
              onClick={handleRetry}
              disabled={isRetrying}
              className="flex-1 px-6 py-3 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-xl font-semibold hover:from-red-700 hover:to-red-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-105 active:scale-95 shadow-lg"
            >
              {isRetrying ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Retrying...
                </span>
              ) : (
                'Try Again'
              )}
            </button>
          )}
          
          {onLoadManually && (
            <button
              onClick={onLoadManually}
              className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl font-semibold hover:from-blue-700 hover:to-blue-800 transition-all duration-200 transform hover:scale-105 active:scale-95 shadow-lg"
            >
              Load ROM Manually
            </button>
          )}
        </div>
        
        {/* Show Details Toggle */}
        <button
          onClick={() => setShowDetails(!showDetails)}
          className="mt-4 text-sm text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-200 transition-colors duration-200"
        >
          {showDetails ? 'Hide Details' : 'Show Details'}
        </button>
        
        {/* Error Details */}
        {showDetails && (
          <div className="mt-4 p-4 bg-red-100 dark:bg-red-900/30 rounded-lg border border-red-200 dark:border-red-700 max-w-full overflow-auto">
            <h4 className="text-sm font-semibold text-red-800 dark:text-red-200 mb-2">Technical Details:</h4>
            <code className="text-xs text-red-700 dark:text-red-300 font-mono break-all">
              {error}
            </code>
          </div>
        )}
        
        {/* Suggestions */}
        <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-700">
          <h4 className="text-sm font-semibold text-blue-800 dark:text-blue-200 mb-2">Troubleshooting Tips:</h4>
          <ul className="text-sm text-blue-700 dark:text-blue-300 space-y-1">
            <li>• Check your internet connection</li>
            <li>• Ensure the ROM file is valid (.gba format)</li>
            <li>• Try refreshing the page</li>
            <li>• Clear your browser cache</li>
          </ul>
        </div>
      </div>
    </div>
  );
};