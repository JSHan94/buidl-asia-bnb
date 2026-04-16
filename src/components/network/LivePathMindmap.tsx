'use client';

import { motion } from 'framer-motion';
import type { CSSProperties } from 'react';
import { parseIntent } from '../../parser/intent-parser';
import type { ParsedIntent } from '../../types/intent';
import type { NetworkMode } from '../../config/networks';
import { Badge } from '../ui/Badge';
import { ChainIcon } from '../ui/ChainIcon';
import type { EcosystemNodeKey } from './types';

export type PathKey = 'swap_to_venus' | 'bridge_to_opbnb' | 'swap_to_hold';

const PATH_ACCENTS: Record<PathKey, { stroke: string; chipBg: string; chipText: string }> = {
  swap_to_venus: {
    stroke: '#2563EB',
    chipBg: '#F4F4EF',
    chipText: '#1D4ED8',
  },
  bridge_to_opbnb: {
    stroke: '#F59E0B',
    chipBg: '#F4F4EF',
    chipText: '#B45309',
  },
  swap_to_hold: {
    stroke: '#059669',
    chipBg: '#F4F4EF',
    chipText: '#047857',
  },
};

const PATHS: Array<{
  key: PathKey;
  label: string;
  summary: string;
  explanation: string;
  focus: EcosystemNodeKey;
  presetIntent: string;
  nodes: Array<{ key: EcosystemNodeKey | 'wallet'; label: string; x: string; y: string }>;
  edges: Array<{ from: number; to: number; label: string; x: string; y: string }>;
}> = [
  {
    key: 'swap_to_venus',
    label: 'Swap → Lend',
    summary: 'BNB Chain → PancakeSwap → Venus',
    explanation: 'Swap first, then supply the output into Venus.',
    focus: 'venus',
    presetIntent: 'Swap 0.25 BNB to USDT on PancakeSwap and then supply it to Venus',
    nodes: [
      { key: 'bsc', label: 'BNB Chain', x: '10%', y: '48%' },
      { key: 'pancakeswap', label: 'PancakeSwap', x: '42%', y: '28%' },
      { key: 'venus', label: 'Venus', x: '74%', y: '20%' },
    ],
    edges: [
      { from: 0, to: 1, label: 'swap', x: '28%', y: '32%' },
      { from: 1, to: 2, label: 'supply', x: '58%', y: '22%' },
    ],
  },
  {
    key: 'bridge_to_opbnb',
    label: 'Bridge → L2',
    summary: 'BNB Chain → Bridge → opBNB',
    explanation: 'Bridge native BNB from the main chain into opBNB.',
    focus: 'opbnb_bridge',
    presetIntent: 'Bridge 0.10 BNB to opBNB',
    nodes: [
      { key: 'bsc', label: 'BNB Chain', x: '10%', y: '48%' },
      { key: 'opbnb_bridge', label: 'Bridge', x: '42%', y: '48%' },
      { key: 'opbnb', label: 'opBNB', x: '74%', y: '48%' },
    ],
    edges: [
      { from: 0, to: 1, label: 'bridge', x: '28%', y: '44%' },
      { from: 1, to: 2, label: 'arrive', x: '58%', y: '44%' },
    ],
  },
  {
    key: 'swap_to_hold',
    label: 'Swap → Hold',
    summary: 'BNB Chain → PancakeSwap → Wallet',
    explanation: 'Swap on PancakeSwap and keep the result in the wallet.',
    focus: 'pancakeswap',
    presetIntent: 'Swap 0.40 BNB to USDC on PancakeSwap with 0.5% slippage',
    nodes: [
      { key: 'bsc', label: 'BNB Chain', x: '10%', y: '48%' },
      { key: 'pancakeswap', label: 'PancakeSwap', x: '42%', y: '68%' },
      { key: 'wallet', label: 'Wallet', x: '74%', y: '68%' },
    ],
    edges: [
      { from: 0, to: 1, label: 'swap', x: '28%', y: '62%' },
      { from: 1, to: 2, label: 'hold', x: '58%', y: '68%' },
    ],
  },
];

function pathForIntent(intent: ParsedIntent | null): PathKey | null {
  if (!intent) return null;
  if (intent.action_type === 'bridge' || intent.protocol_hint === 'opbnb_bridge') return 'bridge_to_opbnb';
  if (intent.action_type === 'lend' || intent.protocol_hint === 'venus') return 'swap_to_venus';
  if (intent.action_type === 'swap' || intent.protocol_hint === 'pancakeswap') return 'swap_to_hold';
  return null;
}

function pathForSelection(selectedNode: EcosystemNodeKey | null): PathKey | null {
  if (selectedNode === 'venus') return 'swap_to_venus';
  if (selectedNode === 'opbnb' || selectedNode === 'opbnb_bridge') return 'bridge_to_opbnb';
  if (selectedNode === 'pancakeswap') return 'swap_to_hold';
  return null;
}

export function resolveLivePath(args: {
  draftIntent: string;
  parsedIntent: ParsedIntent | null;
  selectedNode: EcosystemNodeKey | null;
}): PathKey | null {
  const draftParsed = args.draftIntent.trim() ? parseIntent(args.draftIntent).selected : null;
  return pathForIntent(args.parsedIntent ?? draftParsed) ?? pathForSelection(args.selectedNode);
}

export function getHighlightedNodesForPath(pathKey: PathKey | null): EcosystemNodeKey[] {
  if (!pathKey) return [];
  const path = PATHS.find((entry) => entry.key === pathKey);
  if (!path) return [];
  return path.nodes
    .map((node) => node.key)
    .filter((node): node is EcosystemNodeKey => node !== 'wallet');
}

export function getRouteExplanation(pathKey: PathKey | null): string | null {
  if (!pathKey) return null;
  const path = PATHS.find((entry) => entry.key === pathKey);
  return path?.explanation ?? null;
}

export function getRouteAccent(pathKey: PathKey | null) {
  return pathKey ? PATH_ACCENTS[pathKey] : null;
}

function NodeCard({
  node,
  label,
  selected,
  onClick,
  style,
}: {
  node: EcosystemNodeKey | 'wallet';
  label: string;
  selected: boolean;
  onClick: () => void;
  style: CSSProperties;
}) {
  return (
    <motion.button
      onClick={onClick}
      whileHover={{ x: -2, y: -2 }}
      transition={{ duration: 0.12 }}
      className={`absolute w-[150px] border-[3px] border-black px-3 py-3 text-left ${
        selected
          ? 'bg-[#FFF5B1] shadow-[6px_6px_0_#000]'
          : 'bg-white shadow-[3px_3px_0_#000]'
      }`}
      style={style}
    >
      <div className="flex items-center gap-3">
        <div className="border-[3px] border-black bg-white p-2 shrink-0">
          {node === 'wallet' ? (
            <div className="w-[42px] h-[42px] flex items-center justify-center text-2xl">👛</div>
          ) : (
            <ChainIcon node={node} size={42} />
          )}
        </div>
        <div>
          <div className="font-mono text-[9px] font-black uppercase tracking-[2px]">{label}</div>
        </div>
      </div>
    </motion.button>
  );
}

export function LivePathMindmap({
  mode,
  selectedNode,
  draftIntent,
  parsedIntent,
  onSelectNode,
  onPresetSelect,
}: {
  mode: NetworkMode;
  selectedNode: EcosystemNodeKey | null;
  draftIntent: string;
  parsedIntent: ParsedIntent | null;
  onSelectNode: (node: EcosystemNodeKey) => void;
  onPresetSelect: (intent: string, focus: EcosystemNodeKey) => void;
}) {
  const activePath = resolveLivePath({ draftIntent, parsedIntent, selectedNode });
  const primaryPreset = activePath ? PATHS.find((path) => path.key === activePath) ?? null : null;
  const accent = activePath ? PATH_ACCENTS[activePath] : null;

  return (
    <section className="border-[3px] border-black bg-white shadow-[8px_8px_0_#000] p-4 md:p-5">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between mb-4">
        <div>
          <div className="font-mono text-[9px] font-black uppercase tracking-[3px] text-[#999]">Live interaction map</div>
          <div className="font-mono text-lg md:text-xl font-black uppercase tracking-[2px]">
            {primaryPreset ? primaryPreset.summary : 'Preset route candidates'}
          </div>
          {primaryPreset && (
            <div
              className="mt-2 inline-flex px-3 py-2 border-[3px] border-black font-mono text-[9px] font-black uppercase tracking-[1.5px] shadow-[3px_3px_0_#000]"
              style={{ background: accent?.chipBg, color: accent?.chipText }}
            >
              {primaryPreset.explanation}
            </div>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge tone="white">{mode}</Badge>
          <Badge tone="lime">Live services only</Badge>
          <Badge tone="white">{primaryPreset ? 'Matched to your intent' : '3 preset candidates'}</Badge>
        </div>
      </div>

      {primaryPreset ? (
        <>
          <div className="hidden lg:block">
            <div className="relative min-h-[340px]">
              <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none">
                {primaryPreset.edges.map((edge, index) => {
                  const start = primaryPreset.nodes[edge.from];
                  const end = primaryPreset.nodes[edge.to];
                  const midpointX = (Number.parseFloat(start.x) + Number.parseFloat(end.x)) / 2;
                  return (
                    <motion.path
                      key={`${edge.from}-${edge.to}-${index}`}
                      d={`M ${Number.parseFloat(start.x)} ${Number.parseFloat(start.y)} C ${midpointX} ${Number.parseFloat(start.y)}, ${midpointX} ${Number.parseFloat(end.y)}, ${Number.parseFloat(end.x)} ${Number.parseFloat(end.y)}`}
                      stroke={accent?.stroke ?? '#FF5733'}
                      strokeWidth="2.2"
                      fill="none"
                      strokeDasharray="4 2"
                      initial={{ pathLength: 0, opacity: 0.25 }}
                      animate={{ pathLength: 1, opacity: 1 }}
                      transition={{ duration: 0.55, delay: index * 0.08 }}
                    />
                  );
                })}
                {primaryPreset.edges.map((edge, index) => {
                  const start = primaryPreset.nodes[edge.from];
                  const end = primaryPreset.nodes[edge.to];
                  const midpointX = (Number.parseFloat(start.x) + Number.parseFloat(end.x)) / 2;
                  const pathD = `M ${Number.parseFloat(start.x)} ${Number.parseFloat(start.y)} C ${midpointX} ${Number.parseFloat(start.y)}, ${midpointX} ${Number.parseFloat(end.y)}, ${Number.parseFloat(end.x)} ${Number.parseFloat(end.y)}`;
                  return (
                    <motion.circle
                      key={`pulse-${edge.from}-${edge.to}-${index}`}
                      r="1.6"
                      fill={accent?.stroke ?? '#FF5733'}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: [0, 1, 0] }}
                      transition={{ duration: 1.2, delay: index * 0.15, repeat: Infinity, ease: 'easeInOut' }}
                    >
                      <animateMotion dur="1.2s" repeatCount="indefinite" path={pathD} />
                    </motion.circle>
                  );
                })}
              </svg>
              {primaryPreset.edges.map((edge, index) => (
                <motion.div
                  key={`label-${edge.from}-${edge.to}-${index}`}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.18, delay: 0.12 + index * 0.06 }}
                  className="absolute px-2 py-1 border-2 border-black bg-white font-mono text-[8px] font-black uppercase tracking-[1.5px] shadow-[2px_2px_0_#000]"
                  style={{ left: edge.x, top: edge.y, transform: 'translate(-50%, -50%)', color: accent?.chipText }}
                >
                  {edge.label}
                </motion.div>
              ))}

              {primaryPreset.nodes.map((node) => (
                <NodeCard
                  key={`${primaryPreset.key}-${node.key}-${node.label}`}
                  node={node.key}
                  label={node.label}
                  selected={node.key !== 'wallet' && selectedNode === node.key}
                  onClick={() => {
                    if (node.key !== 'wallet') onSelectNode(node.key);
                  }}
                  style={{ left: node.x, top: node.y, transform: 'translate(-50%, -50%)' }}
                />
              ))}
            </div>
          </div>
          <div
            className="lg:hidden border-[3px] border-black p-4 shadow-[4px_4px_0_#000]"
            style={{ background: accent?.chipBg }}
          >
            <div className="space-y-3">
              {primaryPreset.nodes.map((node, nodeIndex) => (
                <div key={`mobile-${primaryPreset.key}-${node.label}-${nodeIndex}`} className="space-y-2">
                  <div className="flex items-center gap-3">
                    <div className="border-[3px] border-black bg-white p-2 shrink-0">
                      {node.key === 'wallet' ? (
                        <div className="w-[32px] h-[32px] flex items-center justify-center text-lg">👛</div>
                      ) : (
                        <ChainIcon node={node.key} size={32} />
                      )}
                    </div>
                    <div className="font-mono text-[9px] font-black uppercase tracking-[1.5px]">{node.label}</div>
                  </div>
                  {nodeIndex < primaryPreset.nodes.length - 1 && (
                    <div className="pl-4 flex items-center gap-2">
                      <div
                        className="w-[3px] h-6 border border-black"
                        style={{ background: accent?.stroke }}
                      />
                      <div
                        className="px-2 py-1 border-2 border-black bg-white font-mono text-[8px] font-black uppercase tracking-[1.5px]"
                        style={{ color: accent?.chipText }}
                      >
                        {primaryPreset.edges[nodeIndex]?.label}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
          {PATHS.map((path, index) => (
            <motion.button
              key={`preview-${path.key}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.18, delay: index * 0.04 }}
              whileHover={{ x: -2, y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onPresetSelect(path.presetIntent, path.focus)}
              className="h-full border-[3px] border-black bg-[#f9f9f9] p-4 text-left shadow-[4px_4px_0_#000] flex flex-col"
            >
              <div className="font-mono text-[8px] font-black uppercase tracking-[2px] text-[#666]">{path.label}</div>
              <div className="font-mono text-[10px] font-black uppercase tracking-[1.5px] mt-2">{path.summary}</div>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                {path.nodes.map((node, nodeIndex) => (
                  <div key={`${path.key}-${node.label}-${nodeIndex}`} className="flex items-center gap-2">
                    <div className="border-[3px] border-black bg-white p-1.5">
                      {node.key === 'wallet' ? (
                        <div className="w-[26px] h-[26px] flex items-center justify-center text-base">👛</div>
                      ) : (
                        <ChainIcon node={node.key} size={26} />
                      )}
                    </div>
                    {nodeIndex < path.nodes.length - 1 && <span className="font-mono text-sm font-black">→</span>}
                  </div>
                ))}
              </div>
            </motion.button>
          ))}
        </div>
      )}

      {primaryPreset && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {PATHS.map((path, index) => (
            <motion.button
              key={path.key}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.18, delay: index * 0.04 }}
              whileHover={{ x: -2, y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onPresetSelect(path.presetIntent, path.focus)}
              className={`h-full border-[3px] border-black p-3 text-left flex flex-col ${
                primaryPreset.key === path.key
                  ? 'bg-black text-[#CCFF00] shadow-[5px_5px_0_#000]'
                  : 'bg-[#f9f9f9] text-black shadow-[3px_3px_0_#000]'
              }`}
            >
              <div className="font-mono text-[8px] font-black uppercase tracking-[2px] opacity-70">{path.label}</div>
              <div className="font-mono text-[10px] font-black uppercase tracking-[1.5px] mt-2 leading-relaxed">{path.summary}</div>
            </motion.button>
          ))}
        </div>
      )}
    </section>
  );
}
