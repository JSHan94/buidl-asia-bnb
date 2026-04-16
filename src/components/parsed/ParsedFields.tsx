import type { AmbiguityFlag, ParsedIntent } from '../../types/intent';
import { Badge } from '../ui/Badge';
import { MetricRow } from '../ui/MetricRow';

export function ParsedFields({
  intent,
  ambiguities,
  onConfirm,
  onRevise,
}: {
  intent: ParsedIntent;
  ambiguities: AmbiguityFlag[];
  onConfirm: () => void;
  onRevise: () => void;
}) {
  const blocking = ambiguities.some((flag) => flag.blocking);

  return (
    <div className="flex flex-col gap-5 w-full max-w-2xl mx-auto">
      <div className="border-[3px] border-black bg-white shadow-[6px_6px_0_#000] p-5">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div>
            <div className="font-mono text-[9px] font-black uppercase tracking-[3px] text-[#999]">Parsed intent</div>
            <div className="font-mono text-lg font-black uppercase tracking-[2px]">{intent.action_type}</div>
          </div>
          <Badge tone={blocking ? 'red' : 'lime'}>{blocking ? 'Needs clarification' : 'Ready'}</Badge>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="border-2 border-black bg-[#f8f8f8] p-3 space-y-1">
            <MetricRow label="Protocol" value={intent.protocol_hint ?? 'auto'} />
            <MetricRow label="Input" value={intent.input_asset ?? '—'} />
            <MetricRow label="Output" value={intent.output_asset ?? '—'} />
            <MetricRow label="Amount" value={intent.amount_mode === 'all' ? 'all / max' : intent.amount ?? 'missing'} highlight={intent.amount_mode === 'missing'} />
          </div>
          <div className="border-2 border-black bg-[#f8f8f8] p-3 space-y-1">
            <MetricRow label="Source" value={intent.source_chain ?? 'bsc'} />
            <MetricRow label="Destination" value={intent.destination_chain ?? '—'} />
            <MetricRow label="Risk" value={intent.risk_preference} />
            <MetricRow label="Confidence" value={`${Math.round(intent.confidence * 100)}%`} />
          </div>
        </div>

        {ambiguities.length > 0 && (
          <div className="mt-4 border-t-[3px] border-black pt-4 space-y-2">
            <div className="font-mono text-[9px] font-black uppercase tracking-[3px] text-[#999]">Ambiguities</div>
            {ambiguities.map((ambiguity) => (
              <div key={ambiguity.field} className="border-2 border-black p-3 bg-[#fff8f4]">
                <div className="font-mono text-[10px] font-black uppercase tracking-[2px]">{ambiguity.field}</div>
                <div className="font-mono text-[10px] font-bold mt-1">{ambiguity.reason}</div>
                <div className="font-mono text-[9px] font-bold text-[#666] mt-1">Try: {ambiguity.alternatives.join(' / ')}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between gap-3">
        <button onClick={onRevise} className="px-4 py-2 border-[3px] border-black bg-white font-mono text-[10px] font-black uppercase tracking-[2px] shadow-[3px_3px_0_#000]">
          Revise ←
        </button>
        <button
          onClick={onConfirm}
          disabled={blocking}
          className="px-5 py-2 border-[3px] border-black bg-black text-[#CCFF00] font-mono text-[10px] font-black uppercase tracking-[2px] shadow-[3px_3px_0_#000] disabled:opacity-40"
        >
          Confirm + Plan →
        </button>
      </div>
    </div>
  );
}
