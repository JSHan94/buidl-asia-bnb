import type { NetworkMode } from '../config/networks';
import { getChainConfig } from '../config/networks';
import { PROTOCOLS } from '../config/protocols';

const BLOCKS_PER_YEAR = 10_512_000;

interface VenusApiMarket {
  symbol: string | null;
  underlyingSymbol: string | null;
  supplyRatePerBlock: string | null;
  borrowRatePerBlock: string | null;
  cashMantissa: string | null;
  underlyingPriceMantissa: string | null;
  underlyingDecimal: number | string | null;
  collateralFactorMantissa: string | null;
}

interface VenusMarketsResponse {
  result: VenusApiMarket[];
}

export interface VenusMarketInsight {
  symbol: string;
  supplyApr: number;
  borrowApr: number;
  liquidityUsd: number;
  collateralFactor: number;
}

function parseMantissa(value: string | null | undefined, divisor = 1e18): number {
  if (!value) return 0;
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return 0;
  return parsed / divisor;
}

function toApr(ratePerBlock: string | null | undefined): number {
  return parseMantissa(ratePerBlock) * BLOCKS_PER_YEAR * 100;
}

function toLiquidityUsd(market: VenusApiMarket): number {
  const cash = Number(market.cashMantissa ?? 0);
  const price = Number(market.underlyingPriceMantissa ?? 0);
  const decimals = Number(market.underlyingDecimal ?? 18);

  if (!Number.isFinite(cash) || !Number.isFinite(price) || !Number.isFinite(decimals)) return 0;
  return (cash / 10 ** decimals) * (price / 1e18);
}

export async function fetchVenusMarketInsights(mode: NetworkMode, limit = 3): Promise<VenusMarketInsight[]> {
  const chainId = getChainConfig('bsc', mode).chain.id;
  const url = `${PROTOCOLS.venus.apiBase}/markets?chainId=${chainId}&limit=100&page=0`;
  const response = await fetch(url, {
    headers: {
      'accept-version': 'stable',
    },
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error(`Venus API returned ${response.status}.`);
  }

  const data = await response.json() as VenusMarketsResponse;
  return data.result
    .map((market) => ({
      symbol: market.underlyingSymbol ?? market.symbol ?? 'UNKNOWN',
      supplyApr: toApr(market.supplyRatePerBlock),
      borrowApr: toApr(market.borrowRatePerBlock),
      liquidityUsd: toLiquidityUsd(market),
      collateralFactor: parseMantissa(market.collateralFactorMantissa) * 100,
    }))
    .filter((market) => market.symbol !== 'UNKNOWN')
    .sort((left, right) => right.supplyApr - left.supplyApr)
    .slice(0, limit);
}
