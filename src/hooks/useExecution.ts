'use client';

import { useCallback, useState } from 'react';
import type { Address, Hash } from 'viem';
import type { NetworkMode } from '../config/networks';
import { getExplorerTxUrl } from '../config/networks';
import { executeBridgeDeposit } from '../services/bridge';
import { executePancakeSwap } from '../services/pancake';
import { executeVenusSupply } from '../services/venus';
import type { ExecutionResult } from '../types/flow';
import type { ExecutionPlan, PlanStep } from '../types/plan';
import { getInjectedProvider, switchOrAddChain } from '../services/wallet';

export type ExecutionPhase = 'idle' | 'preparing' | 'executing' | 'bridging' | 'done' | 'error';

export interface ExecutionStepState {
  label: string;
  chain: 'bsc' | 'opbnb';
  status: 'pending' | 'active' | 'complete' | 'failed';
  txHash?: Hash;
  explorerUrl?: string | null;
  note?: string;
  error?: string;
}

interface ExecutionState {
  phase: ExecutionPhase;
  steps: ExecutionStepState[];
  currentStep: number;
  error: string | null;
  result: ExecutionResult | null;
}

function makeStepLabel(step: PlanStep): string {
  return step.description;
}

function isWalletRejected(error: unknown): boolean {
  const code = (error as { code?: number } | undefined)?.code;
  const message = error instanceof Error ? error.message.toLowerCase() : '';
  return (
    code === 4001 ||
    message.includes('user rejected') ||
    message.includes('rejected the request') ||
    message.includes('user denied')
  );
}

async function demoSign(account: Address, step: PlanStep): Promise<{ hash: Hash; verification: string }> {
  const provider = getInjectedProvider();
  if (!provider) throw new Error('No injected wallet found.');

  const message = [
    `[DEMO] ${step.description}`,
    `Operation: ${step.operation}`,
    `Chain: ${step.chain}`,
    `Amount: ${step.amount}`,
    step.asset_in ? `Asset In: ${step.asset_in}` : '',
    step.asset_out ? `Asset Out: ${step.asset_out}` : '',
    `Timestamp: ${new Date().toISOString()}`,
  ].filter(Boolean).join('\n');

  const signature = await provider.request({
    method: 'personal_sign',
    params: [
      `0x${Array.from(new TextEncoder().encode(message))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('')}`,
      account,
    ],
  }) as Hash;

  // Use first 32 bytes of the signature as a fake tx hash for demo display
  const fakeTxHash = (signature.slice(0, 66)) as Hash;

  await new Promise((r) => setTimeout(r, 800 + Math.random() * 1200));

  const verificationMessages: Record<string, string> = {
    swap: 'Swap signed and simulated successfully.',
    supply: 'Supply position signed and simulated.',
    bridge: 'Bridge deposit signed and simulated.',
    network_check: 'Wallet network synchronized.',
  };

  return {
    hash: fakeTxHash,
    verification: verificationMessages[step.operation] ?? 'Step signed successfully.',
  };
}

export function useExecution(mode: NetworkMode, onSettled?: () => void, demoMode = false) {
  const [state, setState] = useState<ExecutionState>({
    phase: 'idle',
    steps: [],
    currentStep: -1,
    error: null,
    result: null,
  });

  const updateStep = useCallback((index: number, update: Partial<ExecutionStepState>) => {
    setState((prev) => ({
      ...prev,
      steps: prev.steps.map((step, stepIndex) => (stepIndex === index ? { ...step, ...update } : step)),
    }));
  }, []);

  const executePlan = useCallback(async (plan: ExecutionPlan, account?: Address) => {
    if (!account) {
      setState((prev) => ({
        ...prev,
        phase: 'idle',
        error: 'Connect an EVM wallet before execution. No transaction was sent.',
        result: null,
      }));
      return;
    }

    const steps: ExecutionStepState[] = plan.steps.map((step) => ({
      label: makeStepLabel(step),
      chain: step.chain,
      status: 'pending',
      explorerUrl: null,
    }));

    setState({
      phase: 'preparing',
      steps,
      currentStep: -1,
      error: null,
      result: null,
    });

    const txHashes: string[] = [];
    const verificationNotes: string[] = [];
    let currentStepIndex = -1;

    try {
      for (const step of plan.steps) {
        currentStepIndex = step.step_index;
        updateStep(step.step_index, { status: 'active' });
        setState((prev) => ({
          ...prev,
          currentStep: step.step_index,
          phase: step.operation === 'bridge' ? 'bridging' : step.operation === 'network_check' ? 'preparing' : 'executing',
        }));

        if (demoMode) {
          if (step.operation === 'network_check') {
            await new Promise((r) => setTimeout(r, 600));
            updateStep(step.step_index, { status: 'complete', note: 'Wallet network synchronized.' });
            continue;
          }

          const result = await demoSign(account, step);
          txHashes.push(result.hash);
          verificationNotes.push(result.verification);
          updateStep(step.step_index, {
            status: 'complete',
            txHash: result.hash,
            explorerUrl: null,
            note: result.verification,
          });
          continue;
        }

        if (step.operation === 'network_check') {
          await switchOrAddChain(mode, step.chain);
          updateStep(step.step_index, { status: 'complete', note: 'Wallet network synchronized.' });
          continue;
        }

        if (step.operation === 'swap') {
          const result = await executePancakeSwap({
            account,
            mode,
            inputSymbol: String(step.metadata.input_symbol ?? 'BNB'),
            outputSymbol: String(step.metadata.output_symbol ?? 'USDT'),
            amountWei: BigInt(String(step.metadata.amount_wei)),
            slippageBps: Number(step.metadata.slippage_bps ?? 150),
          });

          txHashes.push(result.hash);
          verificationNotes.push(result.verification);
          updateStep(step.step_index, {
            status: 'complete',
            txHash: result.hash,
            explorerUrl: getExplorerTxUrl(step.chain, mode, result.hash),
            note: result.verification,
          });
          continue;
        }

        if (step.operation === 'supply') {
          const result = await executeVenusSupply({
            account,
            mode,
            symbol: String(step.metadata.input_symbol ?? 'BNB'),
            amountWei: BigInt(String(step.metadata.amount_wei)),
          });

          txHashes.push(result.hash);
          verificationNotes.push(result.verification);
          updateStep(step.step_index, {
            status: 'complete',
            txHash: result.hash,
            explorerUrl: getExplorerTxUrl(step.chain, mode, result.hash),
            note: result.verification,
          });
          continue;
        }

        if (step.operation === 'bridge') {
          const result = await executeBridgeDeposit({
            account,
            mode,
            amountWei: BigInt(String(step.metadata.amount_wei)),
          });

          txHashes.push(result.hash);
          verificationNotes.push(result.verification);
          updateStep(step.step_index, {
            status: 'complete',
            txHash: result.hash,
            explorerUrl: getExplorerTxUrl(step.chain, mode, result.hash),
            note: result.verification,
          });
        }
      }

      const result: ExecutionResult = {
        success: true,
        final_state: `${plan.objective} Wallet-confirmed execution finished successfully.`,
        total_cost_usd: plan.total_estimated_fee_usd,
        total_time_seconds: plan.total_estimated_time_seconds,
        steps_completed: plan.steps.length,
        total_steps: plan.steps.length,
        tx_hashes: txHashes,
        verification_notes: verificationNotes,
      };

      setState((prev) => ({ ...prev, phase: 'done', result }));
      onSettled?.();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Execution failed.';
      const noTransactionSent = txHashes.length === 0;
      const walletRejected = isWalletRejected(error);
      const preTxMessage = walletRejected
        ? 'Wallet action was canceled before any transaction was sent.'
        : `Execution stopped before any transaction was sent. ${message}`;

      if (currentStepIndex >= 0) {
        updateStep(currentStepIndex, {
          status: 'failed',
          error: noTransactionSent ? preTxMessage : message,
        });
      }

      if (noTransactionSent) {
        setState((prev) => ({
          ...prev,
          phase: 'error',
          error: preTxMessage,
          result: null,
        }));
        return;
      }

      setState((prev) => ({
        ...prev,
        phase: 'error',
        error: message,
        result: {
          success: false,
          final_state: message,
          total_cost_usd: plan.total_estimated_fee_usd,
          total_time_seconds: plan.total_estimated_time_seconds,
          steps_completed: prev.steps.filter((step) => step.status === 'complete').length,
          total_steps: plan.steps.length,
          tx_hashes: txHashes,
          verification_notes: verificationNotes,
        },
      }));
    }
  }, [mode, demoMode, onSettled, updateStep]);

  const reset = useCallback(() => {
    setState({
      phase: 'idle',
      steps: [],
      currentStep: -1,
      error: null,
      result: null,
    });
  }, []);

  return {
    state,
    executePlan,
    reset,
  };
}
