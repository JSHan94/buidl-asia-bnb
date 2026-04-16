import type { NetworkMode } from '../../config/networks';
import type { ExecutionPhase, ExecutionStepState } from '../../hooks/useExecution';
import { AgentIcon } from '../ui/AgentIcon';

export function ExecutionView({ steps, phase, error, mode }: { steps: ExecutionStepState[]; phase: ExecutionPhase; error: string | null; mode: NetworkMode }) {
  const completed = steps.filter((step) => step.status === 'complete').length;
  const progress = steps.length ? (completed / steps.length) * 100 : 0;

  return (
    <div className="flex flex-col items-center gap-5 w-full max-w-2xl mx-auto">
      <div className="flex items-center gap-3">
        <AgentIcon size="md" expression={phase === 'error' ? 'warning' : 'thinking'} />
        <div>
          <div className="font-mono text-sm font-black uppercase tracking-[3px]">
            {phase === 'bridging' ? 'Bridging...' : phase === 'executing' ? 'Executing...' : phase === 'preparing' ? 'Preparing...' : phase === 'done' ? 'Done' : phase === 'error' ? 'Stopped before execution' : 'Execution'}
          </div>
          <div className="font-mono text-[9px] font-bold uppercase tracking-[2px] text-[#999]">{mode} environment</div>
        </div>
      </div>

      <div className="w-full">
        <div className="flex items-center justify-between mb-1 font-mono text-[9px] font-black uppercase tracking-[2px]">
          <span>Progress</span>
          <span>{completed}/{steps.length}</span>
        </div>
        <div className="h-3 border-[3px] border-black bg-white">
          <div className="h-full bg-[#CCFF00]" style={{ width: `${progress}%` }} />
        </div>
      </div>

      <div className="w-full border-[3px] border-black bg-white shadow-[5px_5px_0_#000] overflow-hidden">
        {steps.map((step, index) => (
          <div key={`${step.label}-${index}`} className={`px-4 py-3 ${index < steps.length - 1 ? 'border-b-2 border-black' : ''}`}>
            <div className="flex items-start gap-3">
              <div className={`w-7 h-7 flex items-center justify-center border-2 border-black font-mono text-[10px] font-black ${step.status === 'complete' ? 'bg-black text-[#CCFF00]' : step.status === 'active' ? 'bg-[#CCFF00]' : step.status === 'failed' ? 'bg-[#FF5733] text-white' : 'bg-white'}`}>
                {step.status === 'complete' ? '✓' : step.status === 'active' ? '~' : step.status === 'failed' ? '!' : '·'}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-mono text-[10px] font-black uppercase tracking-[1.5px]">{step.label}</div>
                {step.note && <div className="font-mono text-[9px] font-bold text-[#666] mt-1">{step.note}</div>}
                {step.explorerUrl && step.txHash && (
                  <a href={step.explorerUrl} target="_blank" rel="noreferrer" className="font-mono text-[9px] font-bold text-[#FF5733] hover:underline mt-1 inline-block">
                    {step.txHash.slice(0, 10)}...{step.txHash.slice(-6)} ↗
                  </a>
                )}
                {step.error && <div className="font-mono text-[9px] font-bold text-[#FF5733] mt-1">{step.error}</div>}
              </div>
            </div>
          </div>
        ))}
      </div>

      {error && <div className="w-full px-4 py-3 border-[3px] border-black bg-[#FF5733] text-white font-mono text-[10px] font-bold shadow-[3px_3px_0_#000]">{error}</div>}
    </div>
  );
}
