import type { Chain } from 'viem';
import { bsc, bscTestnet, opBNB, opBNBTestnet } from 'viem/chains';

export type NetworkMode = 'mainnet' | 'testnet';
export type AppChainKey = 'bsc' | 'opbnb';

export interface AppChainConfig {
  key: AppChainKey;
  chain: Chain;
  shortLabel: string;
  prettyName: string;
  description: string;
  explorerLabel: string;
  role: 'source' | 'destination';
  accent: string;
  mapPosition: { x: number; y: number };
}

const CHAIN_REGISTRY: Record<NetworkMode, Record<AppChainKey, AppChainConfig>> = {
  mainnet: {
    bsc: {
      key: 'bsc',
      chain: bsc,
      shortLabel: 'BNB Chain',
      prettyName: 'BNB Smart Chain',
      description: 'Primary execution layer for swaps, lending, and funding bridge deposits.',
      explorerLabel: 'BscScan',
      role: 'source',
      accent: '#F3BA2F',
      mapPosition: { x: 18, y: 52 },
    },
    opbnb: {
      key: 'opbnb',
      chain: opBNB,
      shortLabel: 'opBNB',
      prettyName: 'opBNB',
      description: 'High-throughput BNB ecosystem L2 for fast gas and application settlement.',
      explorerLabel: 'opBNB Scan',
      role: 'destination',
      accent: '#111827',
      mapPosition: { x: 72, y: 24 },
    },
  },
  testnet: {
    bsc: {
      key: 'bsc',
      chain: bscTestnet,
      shortLabel: 'BNB Testnet',
      prettyName: 'BNB Smart Chain Testnet',
      description: 'Safer environment for dry-running BNB intents with wallet signing.',
      explorerLabel: 'BscScan Testnet',
      role: 'source',
      accent: '#F3BA2F',
      mapPosition: { x: 18, y: 52 },
    },
    opbnb: {
      key: 'opbnb',
      chain: opBNBTestnet,
      shortLabel: 'opBNB Testnet',
      prettyName: 'opBNB Testnet',
      description: 'Destination L2 for bridge demos and low-risk gas validation.',
      explorerLabel: 'opBNBScan Testnet',
      role: 'destination',
      accent: '#111827',
      mapPosition: { x: 72, y: 24 },
    },
  },
};

export function getChainConfig(key: AppChainKey, mode: NetworkMode = 'testnet'): AppChainConfig {
  return CHAIN_REGISTRY[mode][key];
}

export function listChains(mode: NetworkMode = 'testnet'): AppChainConfig[] {
  return Object.values(CHAIN_REGISTRY[mode]);
}

export function findChainById(chainId: number): AppChainConfig | undefined {
  for (const mode of ['mainnet', 'testnet'] as const) {
    for (const chain of Object.values(CHAIN_REGISTRY[mode])) {
      if (chain.chain.id === chainId) return chain;
    }
  }
  return undefined;
}

export function getExplorerTxUrl(chainKey: AppChainKey, mode: NetworkMode, txHash?: string | null): string | null {
  if (!txHash) return null;
  const chain = getChainConfig(chainKey, mode).chain;
  const explorer = chain.blockExplorers?.default?.url;
  return explorer ? `${explorer}/tx/${txHash}` : null;
}

export function getEnvironmentLabel(mode: NetworkMode): string {
  return mode === 'mainnet' ? 'Mainnet' : 'Testnet';
}
