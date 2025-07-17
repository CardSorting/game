'use client';

import React from 'react';

interface FileUploadButtonProps {
  onClick: () => void;
}

export const FileUploadButton: React.FC<FileUploadButtonProps> = ({ onClick }) => {
  return (
    <button
      onClick={onClick}
      className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
    >
      Load ROM
    </button>
  );
};
