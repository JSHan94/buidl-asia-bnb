import type { EcosystemNodeKey } from './types';

export interface EcosystemNodeMeta {
  key: EcosystemNodeKey;
  title: string;
  subtitle: string;
  description: string;
  column: 'base' | 'defi' | 'growth';
  capability: 'execute' | 'explore';
  icon: string;
  iconTone: string;
  logoSrc: string;
}

export const ECOSYSTEM_COLUMNS: Array<{ key: 'base' | 'defi' | 'growth'; title: string; subtitle: string }> = [
  { key: 'base', title: 'Base Layers', subtitle: 'Settlement, scaling, and data layers' },
  { key: 'defi', title: 'Core DeFi', subtitle: 'Execution venues and yield surfaces' },
  { key: 'growth', title: 'Growth + Utility', subtitle: 'Bridge, staking, and discovery layers' },
];

export const ECOSYSTEM_NODES: EcosystemNodeMeta[] = [
  {
    key: 'bsc',
    title: 'BNB Chain',
    subtitle: 'Main execution network',
    description: 'Core settlement layer for swaps, supply routes, and wallet-native actions.',
    column: 'base',
    capability: 'execute',
    icon: '⬢',
    iconTone: '#F3BA2F',
    logoSrc: '/ecosystems/bnb-chain.ico',
  },
  {
    key: 'opbnb',
    title: 'opBNB',
    subtitle: 'High-throughput L2',
    description: 'Fast BNB rollup for low-cost activity and bridge destinations.',
    column: 'base',
    capability: 'execute',
    icon: '⚡',
    iconTone: '#111827',
    logoSrc: '/ecosystems/opbnb.ico',
  },
  {
    key: 'greenfield',
    title: 'BNB Greenfield',
    subtitle: 'Storage + data layer',
    description: 'Data-focused ecosystem layer for storage-centric product storytelling.',
    column: 'base',
    capability: 'explore',
    icon: '☁',
    iconTone: '#9AD0F5',
    logoSrc: '/ecosystems/greenfield.ico',
  },
  {
    key: 'pancakeswap',
    title: 'PancakeSwap',
    subtitle: 'Primary swap venue',
    description: 'Direct BNB-to-token routing with live quotes and wallet execution.',
    column: 'defi',
    capability: 'execute',
    icon: '🥞',
    iconTone: '#D1884F',
    logoSrc: '/ecosystems/pancakeswap.ico',
  },
  {
    key: 'venus',
    title: 'Venus',
    subtitle: 'Lending + supply',
    description: 'Core lending venue with wallet-side supply flows and live market pulse.',
    column: 'defi',
    capability: 'execute',
    icon: '🪐',
    iconTone: '#2775CA',
    logoSrc: '/ecosystems/venus.png',
  },
  {
    key: 'lista',
    title: 'Lista DAO',
    subtitle: 'Yield + collateral',
    description: 'Yield-oriented BNB ecosystem surface for collateral and income narratives.',
    column: 'defi',
    capability: 'explore',
    icon: '🧱',
    iconTone: '#B48E5A',
    logoSrc: '/ecosystems/lista.ico',
  },
  {
    key: 'thena',
    title: 'THENA',
    subtitle: 'Liquidity hub',
    description: 'Alternative trading and liquidity venue to broaden ecosystem coverage.',
    column: 'defi',
    capability: 'explore',
    icon: '🌊',
    iconTone: '#4CC9F0',
    logoSrc: '/ecosystems/thena.png',
  },
  {
    key: 'opbnb_bridge',
    title: 'opBNB Bridge',
    subtitle: 'Canonical bridge entry',
    description: 'Official deposit path for moving native BNB into opBNB.',
    column: 'growth',
    capability: 'execute',
    icon: '🌉',
    iconTone: '#F8F9FA',
    logoSrc: '/ecosystems/opbnb-bridge.ico',
  },
  {
    key: 'bnb_staking',
    title: 'BNB Chain Staking',
    subtitle: 'Official validator layer',
    description: 'An official BNB Chain staking surface that rounds out the board with validator and delegation context.',
    column: 'growth',
    capability: 'explore',
    icon: '🛡',
    iconTone: '#A3E635',
    logoSrc: '/ecosystems/bnb-staking.ico',
  },
  {
    key: 'four_meme',
    title: 'Four.Meme',
    subtitle: 'Meme launch surface',
    description: 'A discovery-style node that communicates the speculative edge of the ecosystem.',
    column: 'growth',
    capability: 'explore',
    icon: '🔥',
    iconTone: '#FB7185',
    logoSrc: '/ecosystems/four-meme.ico',
  },
];

export function getEcosystemNode(key: EcosystemNodeKey): EcosystemNodeMeta {
  const node = ECOSYSTEM_NODES.find((entry) => entry.key === key);
  if (!node) throw new Error(`Unknown ecosystem node: ${key}`);
  return node;
}
