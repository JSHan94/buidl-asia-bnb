'use client';

import { useCallback, useReducer } from 'react';
import type { FlowAction, FlowPhase, FlowState } from '../types/flow';
import type { ParsedIntent } from '../types/intent';
import type { PortfolioSnapshot } from '../services/balances';
import type { NetworkMode } from '../config/networks';
import { parseIntent } from '../parser/intent-parser';
import { generatePlans } from '../planner/plan-generator';
import type { ExecutionPlan } from '../types/plan';
import type { ExecutionResult } from '../types/flow';

const initialState: FlowState = {
  phase: 'input',
  phaseHistory: [],
  raw_intent: '',
  parse_result: null,
  edited_intent: null,
  plans: [],
  selected_plan: null,
  result: null,
  error: null,
};

function pushHistory(state: FlowState): FlowPhase[] {
  return [...state.phaseHistory, state.phase];
}

function reducer(state: FlowState, action: FlowAction): FlowState {
  switch (action.type) {
    case 'SUBMIT_INTENT':
      return { ...state, phase: 'parsing', phaseHistory: pushHistory(state), raw_intent: action.payload, error: null };
    case 'SET_PARSE_RESULT':
      return {
        ...state,
        phase: 'parsed',
        phaseHistory: pushHistory(state),
        parse_result: action.payload,
        edited_intent: action.payload.selected,
        error: null,
      };
    case 'EDIT_INTENT':
      return { ...state, edited_intent: action.payload };
    case 'BEGIN_PLAN':
      return { ...state, phase: 'planning', phaseHistory: pushHistory(state), plans: [], error: null };
    case 'SET_PLANS':
      return { ...state, phase: 'planning', plans: action.payload, error: null };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    case 'SELECT_PLAN':
      return { ...state, phase: 'executing', phaseHistory: pushHistory(state), selected_plan: action.payload, error: null };
    case 'SET_RESULT':
      return { ...state, phase: 'result', phaseHistory: pushHistory(state), result: action.payload, error: null };
    case 'BACK': {
      const history = [...state.phaseHistory];
      const prevPhase = history.pop();
      if (!prevPhase) return { ...initialState };
      return {
        ...state,
        phase: prevPhase,
        phaseHistory: history,
        ...(prevPhase === 'input' ? { parse_result: null, edited_intent: null, plans: [], selected_plan: null, result: null, error: null } : {}),
        ...(prevPhase === 'parsed' ? { plans: [], selected_plan: null, result: null, error: null } : {}),
        ...(prevPhase === 'planning' ? { selected_plan: null, result: null, error: null } : {}),
      };
    }
    case 'RESET':
      return initialState;
    default:
      return state;
  }
}

export function useIntentFlow(portfolio: PortfolioSnapshot | null, mode: NetworkMode) {
  const [state, dispatch] = useReducer(reducer, initialState);

  const submitIntent = useCallback((input: string) => {
    dispatch({ type: 'SUBMIT_INTENT', payload: input });

    window.setTimeout(() => {
      const result = parseIntent(input);
      dispatch({ type: 'SET_PARSE_RESULT', payload: result });
    }, 1100);
  }, []);

  const confirmIntent = useCallback(async () => {
    if (!state.edited_intent) return;
    dispatch({ type: 'BEGIN_PLAN' });

    try {
      const result = await generatePlans(state.edited_intent, portfolio, mode);
      dispatch({ type: 'SET_PLANS', payload: result.plans });
    } catch (error) {
      dispatch({
        type: 'SET_ERROR',
        payload: error instanceof Error ? error.message : 'Failed to generate plans.',
      });
    }
  }, [mode, portfolio, state.edited_intent]);

  const selectPlan = useCallback((plan: ExecutionPlan) => {
    dispatch({ type: 'SELECT_PLAN', payload: plan });
  }, []);

  const setEditedIntent = useCallback((intent: ParsedIntent) => {
    dispatch({ type: 'EDIT_INTENT', payload: intent });
  }, []);

  const setResult = useCallback((result: ExecutionResult) => {
    dispatch({ type: 'SET_RESULT', payload: result });
  }, []);

  const goBack = useCallback(() => {
    dispatch({ type: 'BACK' });
  }, []);

  const reset = useCallback(() => {
    dispatch({ type: 'RESET' });
  }, []);

  return {
    state,
    submitIntent,
    confirmIntent,
    setEditedIntent,
    selectPlan,
    setResult,
    goBack,
    reset,
  };
}
