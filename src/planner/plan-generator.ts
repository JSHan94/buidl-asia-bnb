import { formatUnits, parseUnits } from 'viem';
import { getChainConfig, type NetworkMode } from '../config/networks';
import { getToken } from '../config/protocols';
import { quotePancakeSwap } from '../services/pancake';
import type { PortfolioSnapshot } from '../services/balances';
import type { ParsedIntent } from '../types/intent';
import type { ExecutionPlan, PlanGenerationResult, PlanStep, StrategyType } from '../types/plan';

interface GeneratePlanOptions {
  skipLiveQuote?: boolean;
}

const GAS_BUFFER_WEI = 3_000_000_000_000_000n; // 0.003 BNB

function formatAmountDisplay(amountWei: bigint, decimals: number, symbol: string): string {
  return `${formatUnits(amountWei, decimals)} ${symbol.toUpperCase()}`;
}

function strategyLabel(strategy: StrategyType, label: string): string {
  switch (strategy) {
    case 'fastest':
      return `Fast ${label}`;
    case 'cheapest':
      return `Lean ${label}`;
    case 'safest':
      return `Safe ${label}`;
    default:
      return `Balanced ${label}`;
  }
}

function resolveAmountWei(intent: ParsedIntent, portfolio: PortfolioSnapshot | null): { amountWei: bigint; display: string; warnings: string[] } {
  const warnings: string[] = [];
  const symbol = intent.input_asset ?? 'BNB';
  const chainKey = intent.source_chain ?? 'bsc';
  const token = getToken(symbol, portfolio?.mode ?? 'testnet', chainKey) ?? getToken(symbol, portfolio?.mode ?? 'testnet', 'bsc');
  const decimals = token?.decimals ?? 18;

  if (intent.amount_mode === 'exact' && intent.amount) {
    const amountWei = parseUnits(intent.amount, decimals);
    return {
      amountWei,
      display: formatAmountDisplay(amountWei, decimals, symbol),
      warnings,
    };
  }

  if (!portfolio) {
    throw new Error('Connect a wallet to resolve balances for all/max intents.');
  }

  const chainPortfolio = portfolio.chains[chainKey];
  const rawBalance = symbol.toUpperCase() === 'BNB'
    ? chainPortfolio.native.value
    : (chainPortfolio.tokens.find((entry) => entry.symbol === symbol.toUpperCase())?.value ?? 0n);

  if (intent.amount_mode === 'all') {
    const usable = symbol.toUpperCase() === 'BNB'
      ? (rawBalance > GAS_BUFFER_WEI ? rawBalance - GAS_BUFFER_WEI : 0n)
      : rawBalance;

    if (usable <= 0n) {
      throw new Error(`Not enough ${symbol.toUpperCase()} available after gas buffer.`);
    }

    warnings.push(symbol.toUpperCase() === 'BNB'
      ? 'All/max BNB intents reserve a small gas buffer.'
      : 'Using full token balance for execution preview.');

    return {
      amountWei: usable,
      display: formatAmountDisplay(usable, decimals, symbol),
      warnings,
    };
  }

  if (intent.amount_mode === 'fraction' && intent.amount) {
    const requestedBps = Math.round(Number(intent.amount) * 10_000);
    if (!Number.isFinite(requestedBps) || requestedBps <= 0) {
      throw new Error('Fractional intents require a valid percent or half-style amount.');
    }

    const spendableBase = symbol.toUpperCase() === 'BNB'
      ? (rawBalance > GAS_BUFFER_WEI ? rawBalance - GAS_BUFFER_WEI : 0n)
      : rawBalance;

    const fractionalAmount = (spendableBase * BigInt(requestedBps)) / 10_000n;
    if (fractionalAmount <= 0n) {
      throw new Error(`Not enough ${symbol.toUpperCase()} available for fractional execution.`);
    }

    warnings.push(`Using ${Math.round(Number(intent.amount) * 100)}% of available ${symbol.toUpperCase()} balance.`);

    return {
      amountWei: fractionalAmount,
      display: formatAmountDisplay(fractionalAmount, decimals, symbol),
      warnings,
    };
  }

  throw new Error('A precise amount is required before generating a direct execution plan.');
}

function summarizeWarnings(intent: ParsedIntent, mode: NetworkMode): string[] {
  const warnings: string[] = [...intent.notes];
  if (mode === 'mainnet') {
    warnings.push('Mainnet mode will spend real funds after wallet confirmation.');
  }
  if (intent.allow_partial_execution) {
    warnings.push('Partial execution requested; wallet prompts may still require whole-step approval.');
  }
  if (intent.action_type === 'swap') {
    warnings.push(`Slippage guard set to ${(intent.slippage_bps / 100).toFixed(2)}%.`);
  }
  return warnings;
}

function sumFees(steps: PlanStep[]): number {
  return Number(steps.reduce((total, step) => total + step.estimated_fee_usd, 0).toFixed(2));
}

function sumTimes(steps: PlanStep[]): number {
  return steps.reduce((total, step) => total + step.estimated_time_seconds, 0);
}

function buildPlan(base: Omit<ExecutionPlan, 'id' | 'strategy' | 'label'>, strategy: StrategyType, label: string, extraWarnings: string[] = []): ExecutionPlan {
  return {
    ...base,
    id: `${strategy}-${label.toLowerCase().replace(/\s+/g, '-')}`,
    strategy,
    label: strategyLabel(strategy, label),
    warnings: [...base.warnings, ...extraWarnings],
  };
}

export async function generatePlans(
  intent: ParsedIntent,
  portfolio: PortfolioSnapshot | null,
  mode: NetworkMode,
  options: GeneratePlanOptions = {},
): Promise<PlanGenerationResult> {
  const { amountWei, display, warnings: amountWarnings } = resolveAmountWei(intent, portfolio);
  const warnings = summarizeWarnings(intent, mode).concat(amountWarnings);

  if (intent.action_type === 'swap') {
    const inputSymbol = intent.input_asset ?? 'BNB';
    const outputSymbol = intent.output_asset ?? 'USDT';
    let netOutput = `Live quote pending for ${outputSymbol}`;

    if (!options.skipLiveQuote) {
      try {
        const quote = await quotePancakeSwap({
          mode,
          inputSymbol,
          outputSymbol,
          amountWei,
        });
        netOutput = `~ ${quote.amountOutFormatted} ${outputSymbol}`;
      } catch {
        warnings.push('Live PancakeSwap quote unavailable; route shown as executable preview only.');
      }
    }

    const baseSteps: PlanStep[] = [
      {
        step_index: 0,
        operation: 'network_check',
        protocol: 'wallet',
        chain: 'bsc',
        description: `Switch wallet to ${getChainConfig('bsc', mode).shortLabel}`,
        amount: display,
        asset_in: inputSymbol,
        asset_out: outputSymbol,
        estimated_fee_usd: 0,
        estimated_time_seconds: 8,
        requires_previous: false,
        metadata: { target_chain: 'bsc' },
      },
      {
        step_index: 1,
        operation: 'swap',
        protocol: 'pancakeswap',
        chain: 'bsc',
        description: `${display} → ${outputSymbol} on PancakeSwap Router`,
        amount: display,
        asset_in: inputSymbol,
        asset_out: outputSymbol,
        estimated_fee_usd: mode === 'mainnet' ? 0.18 : 0.01,
        estimated_time_seconds: 35,
        requires_previous: true,
        metadata: {
          input_symbol: inputSymbol,
          output_symbol: outputSymbol,
          amount_wei: amountWei.toString(),
          slippage_bps: intent.slippage_bps,
        },
      },
    ];

    const base = {
      objective: `Swap ${display} into ${outputSymbol} using PancakeSwap.`,
      steps: baseSteps,
      total_estimated_fee_usd: sumFees(baseSteps),
      total_estimated_time_seconds: sumTimes(baseSteps),
      net_output: netOutput,
      risk_level: 'medium' as const,
      route_summary: `BNB Chain → PancakeSwap → ${outputSymbol}`,
      warnings,
    };

    return {
      intent,
      plans: [
        buildPlan(base, 'balanced', 'Swap Route'),
        buildPlan(base, 'fastest', 'Swap Route', ['Faster flow uses a wider default slippage guard during execution.']),
        buildPlan(base, 'safest', 'Swap Route', ['Safer flow relies on the quote preview and still requires wallet confirmation.']),
      ],
      generated_at: Date.now(),
    };
  }

  if (intent.action_type === 'lend') {
    const inputSymbol = intent.input_asset ?? 'BNB';
    const baseSteps: PlanStep[] = [
      {
        step_index: 0,
        operation: 'network_check',
        protocol: 'wallet',
        chain: 'bsc',
        description: `Switch wallet to ${getChainConfig('bsc', mode).shortLabel}`,
        amount: display,
        asset_in: inputSymbol,
        estimated_fee_usd: 0,
        estimated_time_seconds: 8,
        requires_previous: false,
        metadata: { target_chain: 'bsc' },
      },
      {
        step_index: 1,
        operation: 'supply',
        protocol: 'venus',
        chain: 'bsc',
        description: `Supply ${display} to Venus Core Pool`,
        amount: display,
        asset_in: inputSymbol,
        estimated_fee_usd: mode === 'mainnet' ? 0.22 : 0.02,
        estimated_time_seconds: 40,
        requires_previous: true,
        metadata: {
          input_symbol: inputSymbol,
          amount_wei: amountWei.toString(),
        },
      },
    ];

    const base = {
      objective: `Supply ${display} into Venus for yield exposure.`,
      steps: baseSteps,
      total_estimated_fee_usd: sumFees(baseSteps),
      total_estimated_time_seconds: sumTimes(baseSteps),
      net_output: `Venus position opened with ${display}`,
      risk_level: 'low' as const,
      route_summary: 'BNB Chain → Venus Core Pool',
      warnings: warnings.concat(['Venus supplies mint vTokens and remain subject to market risk.']),
    };

    return {
      intent,
      plans: [
        buildPlan(base, 'balanced', 'Supply Route'),
        buildPlan(base, 'safest', 'Supply Route', ['Supply verification checks your vToken balance after execution.']),
      ],
      generated_at: Date.now(),
    };
  }

  if (intent.action_type === 'bridge') {
    const baseSteps: PlanStep[] = [
      {
        step_index: 0,
        operation: 'network_check',
        protocol: 'wallet',
        chain: 'bsc',
        destination_chain: 'opbnb',
        description: `Switch wallet to ${getChainConfig('bsc', mode).shortLabel}`,
        amount: display,
        asset_in: 'BNB',
        estimated_fee_usd: 0,
        estimated_time_seconds: 8,
        requires_previous: false,
        metadata: { target_chain: 'bsc' },
      },
      {
        step_index: 1,
        operation: 'bridge',
        protocol: 'opbnb_bridge',
        chain: 'bsc',
        destination_chain: 'opbnb',
        description: `Deposit ${display} to opBNB via the official bridge proxy`,
        amount: display,
        asset_in: 'BNB',
        asset_out: 'BNB',
        estimated_fee_usd: mode === 'mainnet' ? 0.12 : 0.01,
        estimated_time_seconds: 90,
        requires_previous: true,
        metadata: {
          amount_wei: amountWei.toString(),
          destination_chain: 'opbnb',
        },
      },
    ];

    const base = {
      objective: `Bridge ${display} from BNB Chain to opBNB.`,
      steps: baseSteps,
      total_estimated_fee_usd: sumFees(baseSteps),
      total_estimated_time_seconds: sumTimes(baseSteps),
      net_output: `${display} arriving on opBNB`,
      risk_level: 'low' as const,
      route_summary: 'BNB Chain → opBNB official bridge',
      warnings: warnings.concat(['Arrival on opBNB can lag behind the L1 receipt by a few minutes.']),
    };

    return {
      intent,
      plans: [
        buildPlan(base, 'balanced', 'Bridge Route'),
        buildPlan(base, 'fastest', 'Bridge Route', ['The bridge will still wait for destination crediting when possible.']),
      ],
      generated_at: Date.now(),
    };
  }

  throw new Error('Only swap, lend, and bridge actions are supported in this MVP.');
}
