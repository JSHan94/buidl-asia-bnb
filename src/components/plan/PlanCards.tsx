import type { ExecutionPlan } from '../../types/plan';
import { formatDuration } from '../../lib/format';
import { Badge } from '../ui/Badge';
import { MetricRow } from '../ui/MetricRow';

const STRATEGY_TONE: Record<string, 'lime' | 'white' | 'blue'> = {
  balanced: 'lime',
  fastest: 'blue',
  safest: 'white',
  cheapest: 'white',
};

export function PlanCards({ plans, onSelect }: { plans: ExecutionPlan[]; onSelect: (plan: ExecutionPlan) => void }) {
  return (
    <div className="flex flex-col items-center gap-5 w-full max-w-4xl mx-auto">
      <div className="font-mono text-sm font-black uppercase tracking-[3px]">★ Choose plan</div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full">
        {plans.map((plan) => (
          <button
            key={plan.id}
            onClick={() => onSelect(plan)}
            className="h-full text-left border-[3px] border-black bg-white shadow-[5px_5px_0_#000] hover:shadow-[7px_7px_0_#000] hover:translate-x-[-2px] hover:translate-y-[-2px] transition-all flex flex-col"
          >
            <div className="p-4 border-b-[3px] border-black flex items-center justify-between gap-3">
              <div>
                <div className="font-mono text-[10px] font-black uppercase tracking-[2px] text-[#999]">{plan.objective}</div>
                <div className="font-mono text-sm font-black uppercase tracking-[2px] mt-1">{plan.label}</div>
              </div>
              <Badge tone={STRATEGY_TONE[plan.strategy] ?? 'white'}>{plan.strategy}</Badge>
            </div>
            <div className="p-4 space-y-3 flex-1 flex flex-col">
              <div className="font-mono text-2xl font-black">${plan.total_estimated_fee_usd.toFixed(2)}</div>
              <div className="border-2 border-black p-3 bg-[#f9f9f9] space-y-1">
                <MetricRow label="Route" value={plan.route_summary} />
                <MetricRow label="Time" value={formatDuration(plan.total_estimated_time_seconds)} />
                <MetricRow label="Steps" value={`${plan.steps.length}`} />
                <MetricRow label="Output" value={plan.net_output} highlight />
              </div>
              {plan.warnings.length > 0 && (
                <div className="font-mono text-[9px] font-bold text-[#FF5733]">!! {plan.warnings[0]}</div>
              )}
              <div className="font-mono text-[9px] font-black uppercase tracking-[2px] text-[#666] mt-auto leading-relaxed">
                {plan.steps.map((step) => step.description).join(' · ')}
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
