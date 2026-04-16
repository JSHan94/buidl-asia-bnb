import { motion } from 'framer-motion';
import { AgentIcon } from '../ui/AgentIcon';

const STEPS = ['tokenizing wallet intent', 'matching BNB actions', 'building direct execution graph'];

export function ParseAnimation({ rawIntent }: { rawIntent: string }) {
  return (
    <div className="flex flex-col items-center gap-6 w-full max-w-xl mx-auto text-center">
      <AgentIcon size="lg" expression="thinking" />
      <div className="font-mono text-lg font-black uppercase tracking-[3px]">Analyzing intent</div>
      <div className="w-full border-[3px] border-black bg-white shadow-[6px_6px_0_#000] p-5 text-left">
        <div className="font-mono text-[10px] font-bold text-[#666] mb-4">“{rawIntent}”</div>
        <div className="space-y-3">
          {STEPS.map((step, index) => (
            <motion.div
              key={step}
              initial={{ opacity: 0.25, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.25, duration: 0.4 }}
              className="flex items-center gap-3 font-mono text-[10px] font-black uppercase tracking-[2px]"
            >
              <span className="w-3 h-3 border-2 border-black bg-[#CCFF00] animate-pulse" />
              {step}
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
