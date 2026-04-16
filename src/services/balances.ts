import { erc20Abi, formatUnits, type Address } from 'viem';
import type { AppChainKey, NetworkMode } from '../config/networks';
import { getChainConfig } from '../config/networks';
import { getSupportedTokens } from '../config/protocols';
import { getPublicClient } from './wallet';

export interface AssetBalance {
  symbol: string;
  label: string;
  decimals: number;
  address?: Address;
  value: bigint;
  formatted: string;
}

export interface ChainPortfolio {
  chain: AppChainKey;
  label: string;
  explorerUrl: string;
  native: AssetBalance;
  tokens: AssetBalance[];
}

export interface PortfolioSnapshot {
  address: Address;
  mode: NetworkMode;
  chains: Record<AppChainKey, ChainPortfolio>;
  updatedAt: number;
}

async function fetchChainPortfolio(address: Address, mode: NetworkMode, chainKey: AppChainKey): Promise<ChainPortfolio> {
  const client = getPublicClient(mode, chainKey);
  const chain = getChainConfig(chainKey, mode);
  const nativeValue = await client.getBalance({ address });
  const native = {
    symbol: chain.chain.nativeCurrency.symbol,
    label: chain.chain.nativeCurrency.name,
    decimals: chain.chain.nativeCurrency.decimals,
    value: nativeValue,
    formatted: formatUnits(nativeValue, chain.chain.nativeCurrency.decimals),
  };

  const tokens = await Promise.all(
    getSupportedTokens(mode, chainKey)
      .filter((token) => !token.isNative && token.address)
      .map(async (token) => {
        const value = await client.readContract({
          address: token.address!,
          abi: erc20Abi,
          functionName: 'balanceOf',
          args: [address],
        });

        return {
          symbol: token.symbol,
          label: token.name,
          decimals: token.decimals,
          address: token.address,
          value,
          formatted: formatUnits(value, token.decimals),
        } satisfies AssetBalance;
      }),
  );

  return {
    chain: chainKey,
    label: chain.shortLabel,
    explorerUrl: chain.chain.blockExplorers?.default?.url ?? '',
    native,
    tokens,
  };
}

export async function fetchPortfolio(address: Address, mode: NetworkMode): Promise<PortfolioSnapshot> {
  const [bscPortfolio, opbnbPortfolio] = await Promise.all([
    fetchChainPortfolio(address, mode, 'bsc'),
    fetchChainPortfolio(address, mode, 'opbnb'),
  ]);

  return {
    address,
    mode,
    chains: {
      bsc: bscPortfolio,
      opbnb: opbnbPortfolio,
    },
    updatedAt: Date.now(),
  };
}

export function getPortfolioAsset(portfolio: PortfolioSnapshot | null, chain: AppChainKey, symbol: string): AssetBalance | null {
  if (!portfolio) return null;
  if (symbol.toUpperCase() === 'BNB') {
    return portfolio.chains[chain].native;
  }
  return portfolio.chains[chain].tokens.find((token) => token.symbol === symbol.toUpperCase()) ?? null;
}
