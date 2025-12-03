import React from 'react';
import { ButtonType } from '../types';

interface ButtonProps {
  label: string;
  onClick: (label: string) => void;
  type?: ButtonType;
  className?: string;
  span?: number; 
}

const Button: React.FC<ButtonProps> = ({ 
  label, 
  onClick, 
  type = ButtonType.Number, 
  className = '', 
  span = 1 
}) => {
  
  // Stone rune base style
  // Using complex borders to simulate a 3D stone chip
  const baseStyles = `
    h-14 sm:h-16 text-xl font-bold rounded-md 
    flex items-center justify-center select-none 
    transition-all duration-150 active:scale-95 active:shadow-inner
    border-t border-l border-stone-700
    border-b-4 border-r-4 border-stone-950
    bg-stone-800 shadow-lg
    font-['Cinzel']
  `;
  
  let colorStyles = "";
  
  // Specific Rune Styling Logic
  if (type === ButtonType.Operator) {
    switch (label) {
      case '+': // Earth - Green
        colorStyles = "text-green-500 drop-shadow-[0_0_5px_rgba(34,197,94,0.6)] active:text-green-400";
        break;
      case '-': // Water - Blue
        colorStyles = "text-blue-500 drop-shadow-[0_0_5px_rgba(59,130,246,0.6)] active:text-blue-400";
        break;
      case '×': // Fire - Red
        colorStyles = "text-red-500 drop-shadow-[0_0_5px_rgba(239,68,68,0.6)] active:text-red-400";
        break;
      case '÷': // Air - Light Blue/White
        colorStyles = "text-cyan-300 drop-shadow-[0_0_5px_rgba(103,232,249,0.8)] active:text-cyan-200";
        break;
      default:
        colorStyles = "text-amber-500";
    }
  } else if (type === ButtonType.Function) {
    if (label === 'C') {
      // Clear - Purple/Void
      colorStyles = "text-purple-400 drop-shadow-[0_0_5px_rgba(192,132,252,0.6)] active:text-purple-300";
    } else if (label === '=') {
      // Equals - Gold/Power
      colorStyles = "text-yellow-400 drop-shadow-[0_0_8px_rgba(250,204,21,0.8)] active:text-yellow-200 bg-stone-700";
    }
  } else {
    // Numbers - Silver/Ancient Bone
    colorStyles = "text-stone-300 hover:text-white hover:drop-shadow-[0_0_3px_rgba(255,255,255,0.4)]";
  }

  const gridSpan = span > 1 ? `col-span-${span}` : '';

  return (
    <button
      className={`${baseStyles} ${colorStyles} ${gridSpan} ${className}`}
      onClick={() => onClick(label)}
      type="button"
      aria-label={label === '.' ? 'Decimal' : label}
    >
      {label}
    </button>
  );
};

export default Button;