import type { Address } from 'viem';
import type { AppChainKey, NetworkMode } from './networks';

export type SupportedProtocol = 'pancakeswap' | 'venus' | 'opbnb_bridge' | 'stakehub';

export interface TokenConfig {
  symbol: string;
  name: string;
  address?: Address;
  decimals: number;
  chain: AppChainKey;
  isNative?: boolean;
  color: string;
  supportedBy: SupportedProtocol[];
}

const TOKENS: Record<NetworkMode, TokenConfig[]> = {
  mainnet: [
    {
      symbol: 'BNB',
      name: 'BNB',
      decimals: 18,
      chain: 'bsc',
      isNative: true,
      color: '#F3BA2F',
      supportedBy: ['pancakeswap', 'venus', 'opbnb_bridge', 'stakehub'],
    },
    {
      symbol: 'WBNB',
      name: 'Wrapped BNB',
      address: '0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c',
      decimals: 18,
      chain: 'bsc',
      color: '#D4A017',
      supportedBy: ['pancakeswap', 'venus'],
    },
    {
      symbol: 'USDT',
      name: 'Tether USD',
      address: '0x55d398326f99059fF775485246999027B3197955',
      decimals: 18,
      chain: 'bsc',
      color: '#26A17B',
      supportedBy: ['pancakeswap', 'venus'],
    },
    {
      symbol: 'USDC',
      name: 'USD Coin',
      address: '0x8AC76a51cc950d9822D68b83fE1Ad97B32Cd580d',
      decimals: 18,
      chain: 'bsc',
      color: '#2775CA',
      supportedBy: ['pancakeswap', 'venus'],
    },
    {
      symbol: 'CAKE',
      name: 'PancakeSwap',
      address: '0x0E09FaBB73Bd3Ade0a17ECC321fD13a19e81cE82',
      decimals: 18,
      chain: 'bsc',
      color: '#D1884F',
      supportedBy: ['pancakeswap'],
    },
    {
      symbol: 'BNB',
      name: 'BNB',
      decimals: 18,
      chain: 'opbnb',
      isNative: true,
      color: '#F3BA2F',
      supportedBy: ['opbnb_bridge'],
    },
  ],
  testnet: [
    {
      symbol: 'BNB',
      name: 'Testnet BNB',
      decimals: 18,
      chain: 'bsc',
      isNative: true,
      color: '#F3BA2F',
      supportedBy: ['pancakeswap', 'venus', 'opbnb_bridge', 'stakehub'],
    },
    {
      symbol: 'WBNB',
      name: 'Wrapped Testnet BNB',
      address: '0xae13d989daC2f0dEbFf460aC112a837C89BAa7cd',
      decimals: 18,
      chain: 'bsc',
      color: '#D4A017',
      supportedBy: ['pancakeswap', 'venus'],
    },
    {
      symbol: 'USDT',
      name: 'Testnet USDT',
      address: '0xA11c8D9DC9b66E209Ef60F0C8D969D3CD988782c',
      decimals: 18,
      chain: 'bsc',
      color: '#26A17B',
      supportedBy: ['pancakeswap', 'venus'],
    },
    {
      symbol: 'USDC',
      name: 'Testnet USDC',
      address: '0x16227D60f7a0e586C66B005219dfc887D13C9531',
      decimals: 18,
      chain: 'bsc',
      color: '#2775CA',
      supportedBy: ['pancakeswap', 'venus'],
    },
    {
      symbol: 'BNB',
      name: 'Testnet BNB',
      decimals: 18,
      chain: 'opbnb',
      isNative: true,
      color: '#F3BA2F',
      supportedBy: ['opbnb_bridge'],
    },
  ],
};

const VENUS_VTOKENS: Record<NetworkMode, Record<string, Address>> = {
  mainnet: {
    BNB: '0xA07c5b74C9B40447a954e1466938b865b6BBea36',
    USDT: '0xfD5840Cd36d94D7229439859C0112a4185BC0255',
    USDC: '0xecA88125a5ADbe82614ffC12D0DB554E2e2867C8',
  },
  testnet: {
    BNB: '0x2E7222e51c0f6e98610A1543Aa3836E092CDe62c',
    USDT: '0xb7526572FFE56AB9D7489838Bf2E18e3323b441A',
    USDC: '0xD5C4C2e2facBEB59D0216D0595d63FcDc6F9A1a7',
  },
};

export const PROTOCOLS = {
  pancakeswap: {
    label: 'PancakeSwap',
    website: 'https://pancakeswap.finance/swap?chain=bsc',
    routerV2: {
      mainnet: '0x10ED43C718714eb63d5aA57B78B54704E256024E' as Address,
      testnet: '0xD99D1c33F9fC3444f8101754aBC46c52416550D1' as Address,
    },
  },
  venus: {
    label: 'Venus',
    website: 'https://app.venus.io/',
    apiBase: 'https://api.venus.io',
    corePool: {
      mainnet: '0xfD36E2c2a6789Db23113685031d7F16329158384' as Address,
      testnet: '0x94d1820b2D1c7c7452A163983Dc888CEC546b77D' as Address,
    },
  },
  opbnb_bridge: {
    label: 'opBNB Bridge',
    website: {
      mainnet: 'https://opbnb-bridge.bnbchain.org',
      testnet: 'https://opbnb-testnet-bridge.bnbchain.org',
    },
    proxy: {
      mainnet: '0xF05F0e4362859c3331Cb9395CBC201E3Fa6757Ea' as Address,
      testnet: '0x677311Fd2cCc511Bbc0f581E8d9a07B033D5E840' as Address,
    },
  },
  stakehub: {
    label: 'StakeHub',
    website: 'https://docs.bnbchain.org/bnb-smart-chain/staking/user-guide/',
    contract: '0x0000000000000000000000000000000000002002' as Address,
  },
} as const;

export const QUICK_INTENTS = [
  {
    label: 'Swap BNB → USDT',
    intent: 'Swap 0.25 BNB to USDT on PancakeSwap',
    color: '#F3BA2F',
  },
  {
    label: 'Supply to Venus',
    intent: 'Supply 0.50 BNB to Venus',
    color: '#DFF6FF',
  },
  {
    label: 'Bridge to opBNB',
    intent: 'Bridge half of my BNB to opBNB',
    color: '#FFFFFF',
  },
];

export function getSupportedTokens(mode: NetworkMode, chain: AppChainKey = 'bsc'): TokenConfig[] {
  return TOKENS[mode].filter((token) => token.chain === chain);
}

export function getToken(symbol: string, mode: NetworkMode, chain: AppChainKey = 'bsc'): TokenConfig | null {
  const upper = symbol.toUpperCase();
  return TOKENS[mode].find((token) => token.chain === chain && token.symbol === upper) ?? null;
}

export function getSwapTokens(mode: NetworkMode): TokenConfig[] {
  return getSupportedTokens(mode, 'bsc').filter((token) => token.supportedBy.includes('pancakeswap') && token.symbol !== 'WBNB');
}

export function getWrappedNativeToken(mode: NetworkMode): TokenConfig {
  const token = getToken('WBNB', mode, 'bsc');
  if (!token || !token.address) {
    throw new Error(`Wrapped native token missing for ${mode}`);
  }
  return token;
}

export function getVenusVToken(symbol: string, mode: NetworkMode): Address | null {
  return VENUS_VTOKENS[mode][symbol.toUpperCase()] ?? null;
}


export function getProtocolQuickActions(mode: NetworkMode, chain: AppChainKey) {
  if (chain === 'bsc') {
    return [
      { id: 'swap', label: 'Swap on Pancake', intent: 'swap 0.25 bnb to usdt on pancakeswap', color: '#F3BA2F' },
      { id: 'venus', label: 'Supply to Venus', intent: 'supply 0.50 bnb to venus', color: '#DFF6FF' },
      { id: 'bridge', label: 'Bridge to opBNB', intent: 'bridge 0.1 bnb to opbnb', color: '#FFFFFF' },
    ];
  }
  return [
    { id: 'bridge-back', label: 'Bridge into opBNB', intent: 'bridge 0.05 bnb to opbnb', color: '#FFFFFF' },
  ];
}
