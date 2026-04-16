import test from 'node:test';
import assert from 'node:assert/strict';
import { parseIntent } from './intent-parser';

test('parses an English PancakeSwap intent', () => {
  const parsed = parseIntent('swap 0.25 bnb to usdt on pancakeswap');
  assert.equal(parsed.selected.action_type, 'swap');
  assert.equal(parsed.selected.protocol_hint, 'pancakeswap');
  assert.equal(parsed.selected.input_asset, 'BNB');
  assert.equal(parsed.selected.output_asset, 'USDT');
  assert.equal(parsed.selected.amount, '0.25');
  assert.equal(parsed.ambiguities.length, 0);
});

test('parses a Korean Venus lend intent', () => {
  const parsed = parseIntent('0.5 bnb를 venus에 예치해줘');
  assert.equal(parsed.selected.action_type, 'lend');
  assert.equal(parsed.selected.protocol_hint, 'venus');
  assert.equal(parsed.selected.input_asset, 'BNB');
  assert.equal(parsed.selected.amount, '0.5');
});

test('marks missing amount as blocking ambiguity', () => {
  const parsed = parseIntent('usdt로 스왑해줘');
  assert.equal(parsed.selected.action_type, 'swap');
  assert.equal(parsed.ambiguities.some((flag) => flag.field === 'amount' && flag.blocking), true);
});

test('parses fractional-balance intents', () => {
  const parsed = parseIntent('절반만 bnb를 opbnb로 브릿지해줘');
  assert.equal(parsed.selected.action_type, 'bridge');
  assert.equal(parsed.selected.amount_mode, 'fraction');
  assert.equal(parsed.selected.amount, '0.5');
});

test('parses custom slippage from natural language', () => {
  const parsed = parseIntent('swap 0.4 bnb to usdc on pancakeswap with 0.5% slippage');
  assert.equal(parsed.selected.action_type, 'swap');
  assert.equal(parsed.selected.slippage_bps, 50);
  assert.equal(parsed.selected.notes.some((note) => note.includes('Custom slippage')), true);
});
