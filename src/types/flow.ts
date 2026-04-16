import type { IntentParseResult, ParsedIntent } from './intent';
import type { ExecutionPlan } from './plan';

export type FlowPhase = 'input' | 'parsing' | 'parsed' | 'planning' | 'executing' | 'result';

export interface ExecutionResult {
  success: boolean;
  final_state: string;
  total_cost_usd: number;
  total_time_seconds: number;
  steps_completed: number;
  total_steps: number;
  tx_hashes: string[];
  verification_notes: string[];
}

export interface HistoryEntry {
  id: string;
  raw_intent: string;
  plan_type: string;
  result: ExecutionResult;
  timestamp: number;
}

export interface FlowState {
  phase: FlowPhase;
  phaseHistory: FlowPhase[];
  raw_intent: string;
  parse_result: IntentParseResult | null;
  edited_intent: ParsedIntent | null;
  plans: ExecutionPlan[];
  selected_plan: ExecutionPlan | null;
  result: ExecutionResult | null;
  error: string | null;
}

export type FlowAction =
  | { type: 'SUBMIT_INTENT'; payload: string }
  | { type: 'SET_PARSE_RESULT'; payload: IntentParseResult }
  | { type: 'EDIT_INTENT'; payload: ParsedIntent }
  | { type: 'BEGIN_PLAN' }
  | { type: 'SET_PLANS'; payload: ExecutionPlan[] }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'SELECT_PLAN'; payload: ExecutionPlan }
  | { type: 'SET_RESULT'; payload: ExecutionResult }
  | { type: 'BACK' }
  | { type: 'RESET' };
