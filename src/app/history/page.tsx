"use client";

import Link from 'next/link';
import { useState } from 'react';
import { readHistory } from '../../lib/history';
import { getRouteAccent, resolveLivePath } from '../../components/network/LivePathMindmap';
import type { HistoryEntry } from '../../types/flow';

export default function HistoryPage() {
  const [history] = useState<HistoryEntry[]>(() => readHistory());

  return (
    <main className="min-h-screen px-3 sm:px-4 py-8 sm:py-10 bg-[#f5f5f0]">
      <div className="max-w-5xl mx-auto space-y-4 sm:space-y-5">
        <div className="flex items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="font-mono text-[10px] font-black uppercase tracking-[3px] text-[#999]">Route history</div>
            <h1 className="font-mono text-2xl font-black uppercase tracking-[2px]">BNB Intent Runs</h1>
          </div>
          <Link
            href="/"
            className="px-4 py-2 border-[3px] border-black bg-white font-mono text-[10px] font-black uppercase tracking-[2px] shadow-[3px_3px_0_#000]"
          >
            ← Back home
          </Link>
        </div>

        {history.length === 0 ? (
          <div className="border-[3px] border-black bg-white shadow-[6px_6px_0_#000] p-6 font-mono text-[10px] font-bold text-[#666]">
            No local execution history yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {history.map((entry) => {
              const pathKey = resolveLivePath({
                draftIntent: entry.raw_intent,
                parsedIntent: null,
                selectedNode: null,
              });
              const accent = getRouteAccent(pathKey);

              return (
              <div
                key={entry.id}
                className="border-[3px] border-black bg-white shadow-[5px_5px_0_#000] p-5 space-y-4"
                style={accent ? { boxShadow: `5px 5px 0 ${accent.stroke}` } : undefined}
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="font-mono text-[9px] font-black uppercase tracking-[2px] text-[#999]">{entry.plan_type}</div>
                    <div className="font-mono text-sm font-black uppercase tracking-[2px] mt-1 leading-snug">{entry.raw_intent}</div>
                  </div>
                  <div
                    className={`px-3 py-2 border-[3px] border-black font-mono text-[9px] font-black uppercase tracking-[2px] ${entry.result.success ? 'bg-[#CCFF00]' : 'bg-[#FF5733] text-white'}`}
                  >
                    {entry.result.success ? 'Success' : 'Failed'}
                  </div>
                </div>
                {accent && (
                  <div
                    className="inline-flex px-2 py-1 border-2 border-black bg-white font-mono text-[8px] font-black uppercase tracking-[1.5px]"
                    style={{ color: accent.chipText }}
                  >
                    Route-aligned
                  </div>
                )}
                <div className="font-mono text-[10px] font-bold text-[#444]">{entry.result.final_state}</div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="border-2 border-black p-2 font-mono text-[9px] font-black">Fees: ${entry.result.total_cost_usd.toFixed(2)}</div>
                  <div className="border-2 border-black p-2 font-mono text-[9px] font-black">Steps: {entry.result.steps_completed}/{entry.result.total_steps}</div>
                  <div className="border-2 border-black p-2 font-mono text-[9px] font-black">Time: {entry.result.total_time_seconds}s</div>
                  <div className="border-2 border-black p-2 font-mono text-[9px] font-black">Txs: {entry.result.tx_hashes.length}</div>
                </div>
                <div className="font-mono text-[9px] font-bold text-[#666]">{new Date(entry.timestamp).toLocaleString()}</div>
              </div>
            )})}
          </div>
        )}
      </div>
    </main>
  );
}
