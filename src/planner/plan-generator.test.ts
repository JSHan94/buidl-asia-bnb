import test from 'node:test';
import assert from 'node:assert/strict';
import type { PortfolioSnapshot } from '../services/balances';
import type { ParsedIntent } from '../types/intent';
import { generatePlans } from './plan-generator';

const mockPortfolio: PortfolioSnapshot = {
  address: '0x0000000000000000000000000000000000000001',
  mode: 'testnet',
  updatedAt: Date.now(),
  chains: {
    bsc: {
      chain: 'bsc',
      label: 'BNB Testnet',
      explorerUrl: 'https://testnet.bscscan.com',
      native: {
        symbol: 'BNB',
        label: 'Testnet BNB',
        decimals: 18,
        value: 2_000_000_000_000_000_000n,
        formatted: '2',
      },
      tokens: [
        {
          symbol: 'USDT',
          label: 'Testnet USDT',
          decimals: 18,
          address: '0xA11c8D9DC9b66E209Ef60F0C8D969D3CD988782c',
          value: 500_000_000_000_000_000_000n,
          formatted: '500',
        },
      ],
    },
    opbnb: {
      chain: 'opbnb',
      label: 'opBNB Testnet',
      explorerUrl: 'https://opbnb-testnet.bscscan.com',
      native: {
        symbol: 'BNB',
        label: 'Testnet BNB',
        decimals: 18,
        value: 100_000_000_000_000_000n,
        formatted: '0.1',
      },
      tokens: [],
    },
  },
};

test('generates swap plans without live quote in tests', async () => {
  const intent: ParsedIntent = {
    action_type: 'swap',
    protocol_hint: 'pancakeswap',
    input_asset: 'BNB',
    output_asset: 'USDT',
    amount: '0.2',
    amount_mode: 'exact',
    source_chain: 'bsc',
    destination_chain: null,
    risk_preference: 'balanced',
    slippage_bps: 150,
    allow_partial_execution: false,
    raw_input: 'swap 0.2 BNB to USDT',
    confidence: 0.95,
    notes: [],
  };

  const result = await generatePlans(intent, mockPortfolio, 'testnet', { skipLiveQuote: true });
  assert.equal(result.plans.length, 3);
  assert.equal(result.plans[0].steps[1].operation, 'swap');
});

test('resolves all/max amounts with a gas buffer', async () => {
  const intent: ParsedIntent = {
    action_type: 'bridge',
    protocol_hint: 'opbnb_bridge',
    input_asset: 'BNB',
    output_asset: null,
    amount: null,
    amount_mode: 'all',
    source_chain: 'bsc',
    destination_chain: 'opbnb',
    risk_preference: 'balanced',
    slippage_bps: 0,
    allow_partial_execution: false,
    raw_input: 'bridge all BNB to opBNB',
    confidence: 0.9,
    notes: [],
  };

  const result = await generatePlans(intent, mockPortfolio, 'testnet', { skipLiveQuote: true });
  assert.equal(result.plans[0].steps[1].operation, 'bridge');
  assert.equal(result.plans[0].warnings.some((warning) => warning.includes('gas buffer')), true);
});

test('resolves fractional amounts against wallet balances', async () => {
  const intent: ParsedIntent = {
    action_type: 'lend',
    protocol_hint: 'venus',
    input_asset: 'BNB',
    output_asset: null,
    amount: '0.5',
    amount_mode: 'fraction',
    source_chain: 'bsc',
    destination_chain: null,
    risk_preference: 'balanced',
    slippage_bps: 0,
    allow_partial_execution: false,
    raw_input: 'supply half my bnb to venus',
    confidence: 0.9,
    notes: ['Fractional-balance execution requested.'],
  };

  const result = await generatePlans(intent, mockPortfolio, 'testnet', { skipLiveQuote: true });
  assert.equal(result.plans[0].steps[1].operation, 'supply');
  assert.equal(result.plans[0].warnings.some((warning) => warning.includes('50%')), true);
});
