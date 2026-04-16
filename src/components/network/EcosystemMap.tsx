'use client';

import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import type { PortfolioSnapshot } from '../../services/balances';
import type { NetworkMode } from '../../config/networks';
import { ECOSYSTEM_COLUMNS, ECOSYSTEM_NODES } from './catalog';
import type { EcosystemNodeKey } from './types';
import { ChainIcon } from '../ui/ChainIcon';
import { Badge } from '../ui/Badge';

type FilterKey = 'all' | 'execute' | 'explore' | 'base' | 'defi' | 'growth';

const FILTERS: Array<{ key: FilterKey; label: string }> = [
  { key: 'all', label: 'All ecosystems' },
  { key: 'execute', label: 'Route-ready' },
  { key: 'explore', label: 'Showcase' },
  { key: 'base', label: 'Base layers' },
  { key: 'defi', label: 'Core DeFi' },
  { key: 'growth', label: 'Growth + utility' },
];

function nativeBalance(portfolio: PortfolioSnapshot | null, key: 'bsc' | 'opbnb') {
  return portfolio ? Number(portfolio.chains[key].native.formatted).toFixed(3) : '—';
}

export function EcosystemMap({
  mode,
  selectedNode,
  highlightedNodes,
  activePath,
  routeExplanation,
  onSelectNode,
  portfolio,
  isConnected,
}: {
  mode: NetworkMode;
  selectedNode: EcosystemNodeKey | null;
  highlightedNodes?: EcosystemNodeKey[];
  activePath?: string | null;
  routeExplanation?: string | null;
  onSelectNode: (node: EcosystemNodeKey) => void;
  portfolio: PortfolioSnapshot | null;
  isConnected: boolean;
}) {
  const [filter, setFilter] = useState<FilterKey>('execute');

  const filteredNodes = useMemo(() => {
    const baseNodes = ECOSYSTEM_NODES.filter((node) => {
      if (filter === 'all') return true;
      if (filter === 'execute' || filter === 'explore') return node.capability === filter;
      return node.column === filter;
    });
    if (activePath && highlightedNodes && highlightedNodes.length > 0) {
      return baseNodes.filter((node) => highlightedNodes.includes(node.key));
    }
    return baseNodes;
  }, [activePath, filter, highlightedNodes]);

  const visibleColumns = useMemo(() => {
    return ECOSYSTEM_COLUMNS.filter((column) =>
      filteredNodes.some((node) => node.column === column.key),
    );
  }, [filteredNodes]);

  const accentStyle = useMemo(() => {
    if (activePath === 'swap_to_venus') return { background: '#DBEAFE', color: '#1D4ED8' };
    if (activePath === 'bridge_to_opbnb') return { background: '#FEF3C7', color: '#B45309' };
    if (activePath === 'swap_to_hold') return { background: '#D1FAE5', color: '#047857' };
    return null;
  }, [activePath]);

  return (
    <div
      className="border-[3px] border-black bg-white shadow-[6px_6px_0_#000] p-3 sm:p-4 min-h-[420px]"
      style={activePath ? { boxShadow: `6px 6px 0 ${accentStyle?.color}` } : undefined}
    >
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between mb-4">
        <div>
          <div className="font-mono text-[9px] font-black uppercase tracking-[3px] text-[#999]">Ecosystem Map</div>
          <div className="font-mono text-sm font-black uppercase tracking-[2px]">Secondary board</div>
          {activePath && routeExplanation && (
            <div
              className="mt-2 inline-flex px-3 py-2 border-[3px] border-black font-mono text-[9px] font-black uppercase tracking-[1.5px] shadow-[3px_3px_0_#000]"
              style={accentStyle ?? undefined}
            >
              {routeExplanation}
            </div>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge tone="white">{mode}</Badge>
          <Badge tone="blue">{filteredNodes.length} visible</Badge>
          {activePath && <Badge tone="lime">Route focus</Badge>}
        </div>
      </div>

      {!activePath && (
        <div className="flex flex-wrap gap-2 mb-4">
          {FILTERS.map((entry) => (
            <motion.button
              key={entry.key}
              onClick={() => setFilter(entry.key)}
              whileHover={{ x: -1, y: -1 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.12 }}
              className={`px-3 py-2 border-[3px] border-black font-mono text-[9px] font-black uppercase tracking-[2px] shadow-[3px_3px_0_#000] transition-all ${
                filter === entry.key ? 'bg-black text-[#CCFF00]' : 'bg-white text-black'
              }`}
            >
              {entry.label}
            </motion.button>
          ))}
        </div>
      )}

      <div className={`grid gap-3 sm:gap-4 ${visibleColumns.length > 1 ? 'lg:grid-cols-2' : 'lg:grid-cols-1'}`}>
        {visibleColumns.map((column) => (
          <div key={column.key} className="border-2 border-black bg-[#fafafa] p-3 space-y-2">
            <div>
              <div className="font-mono text-[9px] font-black uppercase tracking-[3px] text-[#999]">{column.title}</div>
              {!activePath && <div className="font-mono text-[10px] font-bold text-[#666] mt-1">{column.subtitle}</div>}
            </div>

            <div className="space-y-2">
              {filteredNodes.filter((node) => node.column === column.key).length === 0 && (
                <div className="border-2 border-dashed border-black bg-white px-3 py-4 font-mono text-[9px] font-bold text-[#777]">
                  No ecosystems match this filter in the {column.title.toLowerCase()} lane.
                </div>
              )}
              {filteredNodes.filter((node) => node.column === column.key).map((node) => (
                <motion.button
                  key={node.key}
                  onClick={() => onSelectNode(node.key)}
                  layout
                  whileHover={{ x: -2, y: -2 }}
                  transition={{ duration: 0.14 }}
                  className={`w-full min-h-[116px] border-[3px] border-black px-3 py-3 text-left transition-all flex flex-col justify-between ${
                    selectedNode === node.key
                      ? 'bg-[#FFF5B1] shadow-[6px_6px_0_#000] translate-x-[-1px] translate-y-[-1px]'
                      : highlightedNodes?.includes(node.key)
                        ? 'bg-[#FFF9D9] shadow-[4px_4px_0_#000]'
                      : 'bg-white shadow-[3px_3px_0_#000] hover:shadow-[5px_5px_0_#000] hover:translate-x-[-1px] hover:translate-y-[-1px]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="border-[3px] border-black bg-white shadow-[2px_2px_0_#000] p-2 shrink-0">
                        <ChainIcon node={node.key} size={40} />
                      </div>
                      <div className="min-w-0">
                        <div className="font-mono text-[10px] font-black uppercase tracking-[2px]">{node.title}</div>
                        <div className="font-mono text-[9px] font-bold text-[#666] uppercase tracking-[1.5px] mt-1">{node.subtitle}</div>
                      </div>
                    </div>
                    <Badge tone={node.capability === 'execute' ? 'lime' : 'white'}>
                      {node.capability === 'execute' ? 'Live' : 'Showcase'}
                    </Badge>
                  </div>

                  {(node.key === 'bsc' || node.key === 'opbnb') && (
                    <div className="mt-3 font-mono text-[10px] font-black border-t-2 border-black pt-3">
                      {nativeBalance(portfolio, node.key)} BNB
                    </div>
                  )}
                </motion.button>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <Badge tone="lime">Live action</Badge>
        {!activePath && <Badge tone="white">UI showcase</Badge>}
        {!activePath && <Badge tone="blue">Bigger real-brand cards</Badge>}
        {!isConnected && <Badge tone="red">Connect a wallet to unlock balances and execution</Badge>}
      </div>
    </div>
  );
}
