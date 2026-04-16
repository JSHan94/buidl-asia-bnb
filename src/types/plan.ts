import type { ParsedIntent, ProtocolKey } from './intent';

export type OperationType = 'network_check' | 'swap' | 'supply' | 'bridge';
export type RiskLevel = 'low' | 'medium' | 'high';
export type StrategyType = 'cheapest' | 'fastest' | 'balanced' | 'safest';
export type StepMetadataValue = string | number | boolean | string[] | null | undefined;

export interface PlanStep {
  step_index: number;
  operation: OperationType;
  protocol: Exclude<ProtocolKey, null> | 'wallet';
  chain: 'bsc' | 'opbnb';
  destination_chain?: 'bsc' | 'opbnb';
  description: string;
  amount: string;
  asset_in?: string | null;
  asset_out?: string | null;
  estimated_fee_usd: number;
  estimated_time_seconds: number;
  requires_previous: boolean;
  metadata: Record<string, StepMetadataValue>;
}

export interface ExecutionPlan {
  id: string;
  strategy: StrategyType;
  label: string;
  objective: string;
  steps: PlanStep[];
  total_estimated_fee_usd: number;
  total_estimated_time_seconds: number;
  net_output: string;
  risk_level: RiskLevel;
  route_summary: string;
  warnings: string[];
}

export interface PlanGenerationResult {
  intent: ParsedIntent;
  plans: ExecutionPlan[];
  generated_at: number;
}
