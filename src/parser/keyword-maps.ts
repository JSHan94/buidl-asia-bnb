export const ACTION_KEYWORDS = {
  swap: ['swap', 'exchange', 'convert', 'trade', '교환', '스왑', '바꿔', '전환'],
  lend: ['lend', 'supply', 'deposit', 'earn', 'yield', '예치', '공급', '렌딩', '입금'],
  bridge: ['bridge', 'send to opbnb', 'move to opbnb', '브릿지', '이동', '옮겨'],
  stake: ['stake', 'delegate', '스테이킹', '스테이크', '위임'],
  transfer: ['transfer', 'send', '전송'],
} as const;

export const PROTOCOL_KEYWORDS = {
  pancakeswap: ['pancake', 'pancakeswap', '팬케이크'],
  venus: ['venus', '비너스'],
  opbnb_bridge: ['opbnb bridge', 'bridge', '브릿지', 'opbnb'],
  stakehub: ['stakehub', 'validator', 'validator set'],
} as const;

export const CHAIN_KEYWORDS = {
  bsc: ['bnb chain', 'bsc', 'bnb smart chain', 'bnb'],
  opbnb: ['opbnb', 'op bnb'],
} as const;

export const RISK_KEYWORDS = {
  fastest: ['fast', 'fastest', 'quick', '빨리', '빠르게'],
  cheapest: ['cheap', 'cheapest', 'lowest fee', '저렴하게', '수수료 적게'],
  safest: ['safe', 'safest', 'conservative', '안전하게'],
  balanced: ['balanced', 'normal', '보통', '균형'],
} as const;

export const ASSET_KEYWORDS = ['bnb', 'wbnb', 'usdt', 'usdc', 'cake'] as const;
export const ALL_KEYWORDS = ['all', 'max', '전부', '전체', '모두', '전량'] as const;
export const HALF_KEYWORDS = ['half', '절반', '반만', '절반만'] as const;
