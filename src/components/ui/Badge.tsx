import type { ReactNode } from 'react';

export function Badge({ children, tone = 'lime' }: { children: ReactNode; tone?: 'lime' | 'white' | 'black' | 'red' | 'blue' }) {
  const tones = {
    lime: 'bg-[#CCFF00] text-black',
    white: 'bg-white text-black',
    black: 'bg-black text-[#CCFF00]',
    red: 'bg-[#FF5733] text-white',
    blue: 'bg-[#DFF6FF] text-black',
  };

  return (
    <span className={`inline-flex items-center px-2 py-1 border-2 border-black font-mono text-[8px] font-black uppercase tracking-[2px] ${tones[tone]}`}>
      {children}
    </span>
  );
}
