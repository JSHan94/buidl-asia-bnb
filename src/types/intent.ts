export type IntentAction = 'swap' | 'lend' | 'bridge' | 'stake' | 'transfer' | 'explore';
export type ProtocolKey = 'pancakeswap' | 'venus' | 'opbnb_bridge' | 'stakehub' | null;
export type StrategyPreference = 'cheapest' | 'fastest' | 'balanced' | 'safest';
export type AmountMode = 'exact' | 'all' | 'fraction' | 'missing';
export type IntentChain = 'bsc' | 'opbnb' | null;

export interface ParsedIntent {
  action_type: IntentAction;
  protocol_hint: ProtocolKey;
  input_asset: string | null;
  output_asset: string | null;
  amount: string | null;
  amount_mode: AmountMode;
  source_chain: IntentChain;
  destination_chain: IntentChain;
  risk_preference: StrategyPreference;
  slippage_bps: number;
  allow_partial_execution: boolean;
  raw_input: string;
  confidence: number;
  notes: string[];
}

export interface AmbiguityFlag {
  field: string;
  reason: string;
  alternatives: string[];
  blocking?: boolean;
}

export interface IntentParseResult {
  candidates: ParsedIntent[];
  ambiguities: AmbiguityFlag[];
  selected: ParsedIntent;
}
