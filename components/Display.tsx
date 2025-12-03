import React from 'react';

interface DisplayProps {
  value: string;
  expression?: string;
}

const Display: React.FC<DisplayProps> = ({ value, expression }) => {
  return (
    <div className="w-full bg-stone-900 p-5 pt-8 pb-4 flex flex-col items-end justify-end z-10 border-b-4 border-stone-800 relative overflow-hidden">
      {/* Decorative inner shadow/glow for the 'screen' look */}
      <div className="absolute inset-0 pointer-events-none shadow-[inset_0_0_20px_rgba(0,0,0,0.8)]"></div>
      
      {/* Ambient glow reflection */}
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-stone-700 to-transparent opacity-50"></div>

      <div className="text-stone-500 text-xs h-5 font-mono mb-1 w-full text-right overflow-hidden whitespace-nowrap tracking-widest uppercase opacity-80 z-10">
        {expression}
      </div>
      
      <div 
        className="text-4xl font-['Cousine'] font-bold tracking-tight overflow-hidden whitespace-nowrap w-full text-right z-10 text-emerald-100 drop-shadow-[0_0_8px_rgba(167,243,208,0.6)]" 
        style={{ direction: 'ltr' }}
      >
        {value}
      </div>
    </div>
  );
};

export default Display;