import type { FlowPhase } from '../../types/flow';

const PHASES: Array<{ key: FlowPhase; label: string }> = [
  { key: 'input', label: 'Intent' },
  { key: 'parsed', label: 'Parse' },
  { key: 'planning', label: 'Plan' },
  { key: 'executing', label: 'Execute' },
  { key: 'result', label: 'Result' },
];

export function PhaseBar({ currentPhase, onBack }: { currentPhase: FlowPhase; onBack?: () => void }) {
  const currentIndex = Math.max(0, PHASES.findIndex((phase) => phase.key === currentPhase));

  return (
    <div className="flex items-center gap-3">
      {onBack && currentPhase !== 'input' && (
        <button
          onClick={onBack}
          className="px-3 py-2 border-[3px] border-black bg-white font-mono text-[9px] font-black uppercase tracking-[2px] shadow-[3px_3px_0_#000] hover:translate-x-[-1px] hover:translate-y-[-1px] transition-all"
        >
          ← Back
        </button>
      )}
      <div className="flex-1 grid grid-cols-5 gap-2">
        {PHASES.map((phase, index) => {
          const active = index <= currentIndex;
          return (
            <div key={phase.key} className="flex flex-col gap-1">
              <div className={`h-3 border-[3px] border-black ${active ? 'bg-[#CCFF00]' : 'bg-white'}`} />
              <span className={`font-mono text-[8px] font-black uppercase tracking-[2px] ${active ? 'text-black' : 'text-[#999]'}`}>
                {phase.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
