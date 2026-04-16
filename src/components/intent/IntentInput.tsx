'use client';

import { useEffect, useRef } from 'react';

export function IntentInput({
  value,
  onChange,
  onSubmit,
}: {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (input: string) => void;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);
  useEffect(() => { ref.current?.focus(); }, []);

  const submit = () => {
    const trimmed = value.trim();
    if (trimmed) onSubmit(trimmed);
  };

  return (
    <div className="w-full">
      <div className="border-[3px] border-black bg-white shadow-[4px_4px_0_#000]">
        <div className="px-4 pt-3"><span className="font-mono text-[9px] font-black uppercase tracking-[3px] text-[#999]">Intent ▸▸▸</span></div>
        <textarea ref={ref} value={value} onChange={(e) => onChange(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submit(); } }} placeholder="Try: Swap 0.25 BNB to USDT on PancakeSwap, supply 0.50 BNB to Venus, or bridge half of my BNB to opBNB..." rows={3} className="w-full bg-transparent font-mono text-sm font-bold text-black placeholder:text-[#ddd] px-4 py-2 resize-none focus:outline-none" />
        <div className="flex items-center justify-between px-4 pb-3">
          <span className="font-mono text-[8px] font-bold uppercase tracking-wider text-[#ccc]">Enter to parse</span>
          <button onClick={submit} disabled={!value.trim()} className="px-4 py-2 border-[3px] border-black bg-black text-[#CCFF00] font-mono text-[10px] font-black uppercase tracking-wider disabled:opacity-30">Parse →</button>
        </div>
      </div>
    </div>
  );
}
