import type { AmbiguityFlag, IntentParseResult, ParsedIntent } from '../types/intent';
import { extractAction, extractAmount, extractAssetMentions, extractChains, extractPartialExecution, extractProtocolHint, extractRiskPreference, extractSlippageBps } from './extractors';
import { tokenize } from './tokenizer';

function computeConfidence(intent: ParsedIntent, actionMatched: boolean): number {
  let score = 0.4;
  if (actionMatched) score += 0.2;
  if (intent.amount_mode !== 'missing') score += 0.15;
  if (intent.input_asset) score += 0.1;
  if (intent.action_type !== 'swap' || intent.output_asset) score += 0.1;
  if (intent.protocol_hint) score += 0.05;
  return Math.min(score, 0.99);
}

function inferProtocol(action: ParsedIntent['action_type'], hinted: ParsedIntent['protocol_hint']): ParsedIntent['protocol_hint'] {
  if (hinted) return hinted;
  if (action === 'swap') return 'pancakeswap';
  if (action === 'lend') return 'venus';
  if (action === 'bridge') return 'opbnb_bridge';
  if (action === 'stake') return 'stakehub';
  return null;
}

function inferAssets(action: ParsedIntent['action_type'], mentioned: string[], amountAsset: string | null): { inputAsset: string | null; outputAsset: string | null } {
  const uniqueMentions = mentioned.filter((symbol, index) => mentioned.indexOf(symbol) === index);

  if (action === 'swap') {
    if (amountAsset && uniqueMentions.length >= 2) {
      return { inputAsset: amountAsset, outputAsset: uniqueMentions.find((symbol) => symbol !== amountAsset) ?? null };
    }
    if (uniqueMentions.length >= 2) {
      return { inputAsset: uniqueMentions[0], outputAsset: uniqueMentions[uniqueMentions.length - 1] };
    }
    return { inputAsset: amountAsset ?? uniqueMentions[0] ?? 'BNB', outputAsset: null };
  }

  if (action === 'lend' || action === 'bridge' || action === 'stake' || action === 'transfer') {
    return { inputAsset: amountAsset ?? uniqueMentions[0] ?? 'BNB', outputAsset: null };
  }

  return { inputAsset: amountAsset ?? uniqueMentions[0] ?? null, outputAsset: null };
}

function detectAmbiguities(intent: ParsedIntent, actionMatched: boolean): AmbiguityFlag[] {
  const flags: AmbiguityFlag[] = [];

  if (!actionMatched) {
    flags.push({
      field: 'action_type',
      reason: 'No clear intent action was recognized.',
      alternatives: ['swap', 'lend', 'bridge'],
      blocking: true,
    });
  }

  if (intent.amount_mode === 'missing') {
    flags.push({
      field: 'amount',
      reason: 'No amount found. Add an explicit amount or say all/max.',
      alternatives: ['0.2 BNB', 'all BNB'],
      blocking: true,
    });
  }

  if (intent.action_type === 'swap' && !intent.output_asset) {
    flags.push({
      field: 'output_asset',
      reason: 'Swap intents need a destination asset.',
      alternatives: ['USDT', 'USDC', 'CAKE'],
      blocking: true,
    });
  }

  return flags;
}

export function parseIntent(rawInput: string): IntentParseResult {
  const { normalized } = tokenize(rawInput);
  const { action, matched: actionMatched } = extractAction(normalized);
  const amount = extractAmount(normalized);
  const assetMentions = extractAssetMentions(normalized).map((entry) => entry.symbol);
  const { source, destination } = extractChains(normalized);
  const riskPreference = extractRiskPreference(normalized);
  const protocolHint = extractProtocolHint(normalized);
  const slippageBps = extractSlippageBps(normalized);
  const assets = inferAssets(action, assetMentions, amount.asset);

  const primary: ParsedIntent = {
    action_type: action,
    protocol_hint: inferProtocol(action, protocolHint),
    input_asset: assets.inputAsset,
    output_asset: assets.outputAsset,
    amount: amount.amount,
    amount_mode: amount.amountMode,
    source_chain: source ?? (action === 'bridge' ? 'bsc' : 'bsc'),
    destination_chain: destination ?? (action === 'bridge' ? 'opbnb' : null),
    risk_preference: riskPreference,
    slippage_bps: action === 'swap' ? slippageBps ?? 150 : 0,
    allow_partial_execution: extractPartialExecution(normalized),
    raw_input: rawInput,
    confidence: 0,
    notes: [
      ...(amount.amountMode === 'fraction' ? ['Fractional-balance execution requested.'] : []),
      ...(slippageBps ? [`Custom slippage detected: ${(slippageBps / 100).toFixed(2)}%.`] : []),
    ],
  };

  if (primary.action_type === 'bridge' && !primary.destination_chain) {
    primary.destination_chain = 'opbnb';
  }

  primary.confidence = computeConfidence(primary, actionMatched);

  const ambiguities = detectAmbiguities(primary, actionMatched);

  return {
    candidates: [primary],
    ambiguities,
    selected: primary,
  };
}
