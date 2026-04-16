import { useState } from 'react';
import type { HistoryEntry } from '../../types/flow';
import { readHistory } from '../../lib/history';
import { getRouteAccent, resolveLivePath } from '../network/LivePathMindmap';

export function RecentHistory({ onHistoryClick }: { onHistoryClick?: () => void }) {
  const [items] = useState<HistoryEntry[]>(() => readHistory().slice(0, 3));

  return (
    <div className="border-[3px] border-black bg-white shadow-[4px_4px_0_#000] p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="font-mono text-[9px] font-black uppercase tracking-[3px] text-[#999]">Recent history</div>
        {onHistoryClick && (
          <button onClick={onHistoryClick} className="font-mono text-[9px] font-black uppercase tracking-[2px] text-[#666] hover:text-black">
            Open →
          </button>
        )}
      </div>
      {items.length === 0 ? (
        <div className="font-mono text-[10px] font-bold text-[#999]">No executions saved yet.</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {items.map((item) => {
            const pathKey = resolveLivePath({
              draftIntent: item.raw_intent,
              parsedIntent: null,
              selectedNode: null,
            });
            const accent = getRouteAccent(pathKey);

            return (
            <div
              key={item.id}
              className="border-2 border-black p-3 bg-[#f8f8f8] space-y-2"
              style={accent ? { boxShadow: `inset 4px 0 0 ${accent.stroke}` } : undefined}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="font-mono text-[8px] font-black uppercase tracking-[2px] text-[#999]">{item.plan_type}</div>
                <span className={`inline-flex w-3 h-3 border-2 border-black ${item.result.success ? 'bg-[#CCFF00]' : 'bg-[#FF5733]'}`} />
              </div>
              <div className="font-mono text-[9px] font-black uppercase leading-snug">{item.raw_intent}</div>
              {accent && (
                <div
                  className="inline-flex px-2 py-1 border-2 border-black bg-white font-mono text-[7px] font-black uppercase tracking-[1.5px]"
                  style={{ color: accent.chipText }}
                >
                  Route match
                </div>
              )}
              <div className="font-mono text-[8px] font-bold text-[#666]">{new Date(item.timestamp).toLocaleDateString()}</div>
            </div>
          )})}
        </div>
      )}
    </div>
  );
}
