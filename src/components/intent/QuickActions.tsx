'use client';
import { motion } from 'framer-motion';

const ACTIONS = [
  { label: 'Swap', intent: 'swap 0.25 bnb to usdt on pancakeswap', color: '#D1884F' },
  { label: 'Supply', intent: 'supply 0.50 bnb to venus', color: '#86EFAC' },
  { label: 'Bridge', intent: 'bridge half of my bnb to opbnb', color: '#FDBA74' },
  { label: 'Low Slippage', intent: 'swap 0.40 bnb to usdc on pancakeswap with 0.5% slippage', color: '#BAE6FD' },
];
export function QuickActions({ onAction }: { onAction: (intent: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {ACTIONS.map((action, index) => (
        <motion.button
          key={action.label}
          onClick={() => onAction(action.intent)}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18, delay: index * 0.04 }}
          whileHover={{ x: -2, y: -2 }}
          whileTap={{ scale: 0.98 }}
          className="min-h-[52px] px-3 py-2 border-[3px] border-black font-mono text-[9px] font-black uppercase tracking-[2px] shadow-[3px_3px_0_#000] inline-flex items-center justify-center text-center"
          style={{ background: action.color }}
        >
          {action.label} →
        </motion.button>
      ))}
    </div>
  );
}
