import { motion } from 'framer-motion';
import type { ExecutionResult } from '../../types/flow';
import type { ExecutionPlan } from '../../types/plan';
import { formatDuration } from '../../lib/format';
import { AgentIcon } from '../ui/AgentIcon';
import { SuccessConfetti } from './SuccessConfetti';

const stampVariants = {
  hidden: { scale: 3, opacity: 0, rotate: -15 },
  visible: {
    scale: 1,
    opacity: 1,
    rotate: -12,
    transition: { type: 'spring' as const, stiffness: 500, damping: 20, delay: 0.3 },
  },
};

const cardVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: (i: number) => ({
    y: 0,
    opacity: 1,
    transition: { delay: 0.1 * i, duration: 0.25, ease: 'easeOut' as const },
  }),
};

export function ResultSummary({ result, plan, rawIntent, onNewIntent }: { result: ExecutionResult; plan: ExecutionPlan; rawIntent: string; onNewIntent: () => void }) {
  return (
    <div className="flex flex-col items-center gap-5 w-full max-w-2xl mx-auto relative">
      {result.success && <SuccessConfetti />}

      <AgentIcon size="lg" expression={result.success ? 'happy' : 'warning'} />

      <div className={`w-full border-[3px] border-black p-5 shadow-[6px_6px_0_#000] relative overflow-hidden ${result.success ? 'bg-[#CCFF00]' : 'bg-[#FF5733] text-white'}`}>
        {result.success && (
          <motion.div
            className="absolute top-3 right-3 border-[3px] border-black px-3 py-1.5 font-mono text-[10px] font-black uppercase tracking-[3px] bg-white text-black pointer-events-none"
            variants={stampVariants}
            initial="hidden"
            animate="visible"
            style={{ transformOrigin: 'center center' }}
          >
            Confirmed
          </motion.div>
        )}

        <div className="flex items-center justify-between gap-3 mb-4">
          <div>
            <div className="font-mono text-[9px] font-black uppercase tracking-[3px]">{result.success ? 'Execution complete' : 'Execution failed'}</div>
            <div className="font-mono text-lg font-black uppercase tracking-[2px] mt-1">{plan.label}</div>
          </div>
          <button
            onClick={onNewIntent}
            className="px-3 py-2 border-[3px] border-black bg-white text-black font-mono text-[9px] font-black uppercase tracking-[2px] shadow-[3px_3px_0_#000]"
          >
            New →
          </button>
        </div>

        <div className="font-mono text-[10px] font-bold mb-4">{result.final_state}</div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-4">
          {[
            { label: 'Fees', value: `$${result.total_cost_usd.toFixed(2)}` },
            { label: 'Time', value: formatDuration(result.total_time_seconds) },
            { label: 'Steps', value: `${result.steps_completed}/${result.total_steps}` },
            { label: 'Output', value: plan.net_output },
          ].map((item, i) => (
            <motion.div
              key={item.label}
              className="border-2 border-black bg-white text-black p-2"
              custom={i}
              variants={cardVariants}
              initial="hidden"
              animate="visible"
            >
              <div className="font-mono text-[8px] font-black uppercase tracking-[2px] text-[#666]">{item.label}</div>
              <div className="font-mono text-sm font-black">{item.value}</div>
            </motion.div>
          ))}
        </div>

        {result.verification_notes.length > 0 && (
          <motion.div
            className="border-2 border-black bg-white text-black p-3 space-y-2"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.3 }}
          >
            <div className="font-mono text-[8px] font-black uppercase tracking-[2px] text-[#666]">Verification notes</div>
            {result.verification_notes.map((note) => (
              <div key={note} className="font-mono text-[10px] font-bold">• {note}</div>
            ))}
          </motion.div>
        )}
      </div>

      <motion.div
        className="w-full border-[3px] border-black bg-white p-4 shadow-[4px_4px_0_#000] font-mono text-[10px] font-bold"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
      >
        "{rawIntent}"
      </motion.div>
    </div>
  );
}
