
import React from 'react';
import { XMarkIcon } from './IconComponents';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children, size = 'md' }) => {
  if (!isOpen) return null;

  const sizeClasses = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-50 transition-opacity duration-300 ease-in-out">
      <div 
        className={`bg-gray-800 rounded-lg shadow-xl w-full ${sizeClasses[size]} 
                   transform transition-all duration-300 ease-in-out scale-95 opacity-0 animate-modalFadeIn 
                   flex flex-col max-h-[90vh] md:max-h-[85vh]`} // Added flex, flex-col, max-h
      >
        <div className="flex justify-between items-center p-6 pb-4 border-b border-gray-700"> {/* Added padding here, removed mb-4 */}
          <h2 className="text-2xl font-semibold text-teal-400">{title}</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-red-500 transition-colors"
            aria-label="닫기"
          >
            <XMarkIcon className="w-7 h-7" />
          </button>
        </div>
        <div className="overflow-y-auto flex-grow p-6"> {/* Added overflow-y-auto, flex-grow, and padding here */}
          {children}
        </div>
      </div>
    </div>
  );
};

export default Modal;
