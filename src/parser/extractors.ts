import type { IntentAction, ProtocolKey, StrategyPreference } from '../types/intent';
import { ACTION_KEYWORDS, ALL_KEYWORDS, ASSET_KEYWORDS, CHAIN_KEYWORDS, HALF_KEYWORDS, PROTOCOL_KEYWORDS, RISK_KEYWORDS } from './keyword-maps';

export interface AssetMention {
  symbol: string;
  index: number;
}

export function extractAction(normalized: string): { action: IntentAction; matched: boolean } {
  for (const [action, keywords] of Object.entries(ACTION_KEYWORDS)) {
    if (keywords.some((keyword) => normalized.includes(keyword))) {
      return { action: action as IntentAction, matched: true };
    }
  }
  return { action: 'explore', matched: false };
}

export function extractProtocolHint(normalized: string): ProtocolKey {
  for (const [protocol, keywords] of Object.entries(PROTOCOL_KEYWORDS)) {
    if (keywords.some((keyword) => normalized.includes(keyword))) {
      return protocol as ProtocolKey;
    }
  }
  return null;
}

export function extractAssetMentions(normalized: string): AssetMention[] {
  const mentions: AssetMention[] = [];
  const regex = new RegExp(`\\b(${ASSET_KEYWORDS.join('|')})\\b`, 'g');
  let match: RegExpExecArray | null;
  while ((match = regex.exec(normalized)) !== null) {
    mentions.push({ symbol: match[1].toUpperCase(), index: match.index });
  }
  return mentions;
}

export function extractAmount(normalized: string): { amount: string | null; amountMode: 'exact' | 'all' | 'fraction' | 'missing'; asset: string | null } {
  const numericMatch = normalized.match(/(\d+(?:\.\d+)?)\s*(bnb|wbnb|usdt|usdc|cake)\b/i);
  if (numericMatch) {
    return {
      amount: numericMatch[1],
      amountMode: 'exact',
      asset: numericMatch[2].toUpperCase(),
    };
  }

  const percentMatch = normalized.match(/(\d+(?:\.\d+)?)\s*%/i);
  if (percentMatch) {
    const fraction = Number(percentMatch[1]) / 100;
    if (Number.isFinite(fraction) && fraction > 0 && fraction <= 1) {
      const firstMention = extractAssetMentions(normalized)[0];
      return {
        amount: fraction.toString(),
        amountMode: 'fraction',
        asset: firstMention?.symbol ?? 'BNB',
      };
    }
  }

  if (HALF_KEYWORDS.some((keyword) => normalized.includes(keyword))) {
    const firstMention = extractAssetMentions(normalized)[0];
    return {
      amount: '0.5',
      amountMode: 'fraction',
      asset: firstMention?.symbol ?? 'BNB',
    };
  }

  if (ALL_KEYWORDS.some((keyword) => normalized.includes(keyword))) {
    const firstMention = extractAssetMentions(normalized)[0];
    return {
      amount: null,
      amountMode: 'all',
      asset: firstMention?.symbol ?? 'BNB',
    };
  }

  return {
    amount: null,
    amountMode: 'missing',
    asset: extractAssetMentions(normalized)[0]?.symbol ?? null,
  };
}

export function extractChains(normalized: string): { source: 'bsc' | 'opbnb' | null; destination: 'bsc' | 'opbnb' | null } {
  const hasOpbnb = CHAIN_KEYWORDS.opbnb.some((keyword) => normalized.includes(keyword));
  const hasBsc = CHAIN_KEYWORDS.bsc.some((keyword) => normalized.includes(keyword));

  if (hasOpbnb && hasBsc) {
    return { source: 'bsc', destination: 'opbnb' };
  }

  if (hasOpbnb) {
    return { source: null, destination: 'opbnb' };
  }

  if (hasBsc) {
    return { source: 'bsc', destination: null };
  }

  return { source: null, destination: null };
}

export function extractRiskPreference(normalized: string): StrategyPreference {
  for (const [risk, keywords] of Object.entries(RISK_KEYWORDS)) {
    if (keywords.some((keyword) => normalized.includes(keyword))) {
      return risk as StrategyPreference;
    }
  }
  return 'balanced';
}

export function extractSlippageBps(normalized: string): number | null {
  const trailing = normalized.match(/(\d+(?:\.\d+)?)\s*%\s*(?:slippage|슬리피지)/i);
  const leading = normalized.match(/(?:slippage|슬리피지)\s*(\d+(?:\.\d+)?)\s*%/i);
  const raw = trailing?.[1] ?? leading?.[1];
  if (!raw) return null;

  const percent = Number(raw);
  if (!Number.isFinite(percent) || percent <= 0) return null;
  return Math.round(percent * 100);
}

export function extractPartialExecution(normalized: string): boolean {
  return normalized.includes('partial') || normalized.includes('부분') || normalized.includes('일부');
}
