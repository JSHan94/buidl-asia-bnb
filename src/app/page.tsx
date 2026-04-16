"use client";

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { Header } from '../components/layout/Header';
import { PhaseBar } from '../components/ui/PhaseBar';
import { EcosystemMap } from '../components/network/EcosystemMap';
import { ChainDetailPanel } from '../components/network/ChainDetailPanel';
import { IntentInput } from '../components/intent/IntentInput';
import { QuickActions } from '../components/intent/QuickActions';
import { RecentHistory } from '../components/history/RecentHistory';
import { ParseAnimation } from '../components/intent/ParseAnimation';
import { ParsedFields } from '../components/parsed/ParsedFields';
import { PlanCards } from '../components/plan/PlanCards';
import { ExecutionView } from '../components/execution/ExecutionView';
import { ResultSummary } from '../components/result/ResultSummary';
import { AgentIcon } from '../components/ui/AgentIcon';
import { HeroPanel } from '../components/layout/HeroPanel';
import { getHighlightedNodesForPath, getRouteExplanation, resolveLivePath } from '../components/network/LivePathMindmap';
import { useWallet } from '../providers/WalletProvider';
import { usePortfolio } from '../hooks/usePortfolio';
import { useIntentFlow } from '../hooks/useIntentFlow';
import { useExecution } from '../hooks/useExecution';
import { useProtocolInsights } from '../hooks/useProtocolInsights';
import { writeHistory } from '../lib/history';
import type { FlowPhase, HistoryEntry } from '../types/flow';
import type { NetworkMode } from '../config/networks';
import type { EcosystemNodeKey } from '../components/network/types';

const transition = { duration: 0.16, ease: 'easeOut' as const };

export default function Home() {
  const router = useRouter();
  const { address, isConnected, switchNetwork } = useWallet();
  const [mode, setMode] = useState<NetworkMode>('testnet');
  const [selectedNode, setSelectedNode] = useState<EcosystemNodeKey | null>('bsc');
  const [draftIntent, setDraftIntent] = useState('');

  const { portfolio, loading: portfolioLoading, error: portfolioError, refresh } = usePortfolio(address, mode);
  const { venusMarkets, venusLoading, venusError } = useProtocolInsights(mode);
  const { state, submitIntent, confirmIntent, selectPlan, setResult, goBack, reset } = useIntentFlow(portfolio, mode);
  const { state: execState, executePlan, reset: resetExecution } = useExecution(mode, refresh, true);
  const lastSavedResultKeyRef = useRef<string | null>(null);

  useEffect(() => {
    if (isConnected) {
      void switchNetwork(mode, 'bsc').catch(() => undefined);
    }
  }, [isConnected, mode, switchNetwork]);

  useEffect(() => {
    if (!execState.result || !state.selected_plan) return;
    if (execState.phase !== 'done' && execState.phase !== 'error') return;

    const resultKey = [
      execState.phase,
      state.raw_intent,
      execState.result.final_state,
      execState.result.tx_hashes.join(','),
      execState.result.steps_completed,
      execState.result.total_steps,
    ].join('|');

    if (lastSavedResultKeyRef.current === resultKey) return;
    lastSavedResultKeyRef.current = resultKey;

    const entry: HistoryEntry = {
      id: crypto.randomUUID(),
      raw_intent: state.raw_intent,
      plan_type: state.selected_plan.label,
      result: execState.result,
      timestamp: Date.now(),
    };
    writeHistory(entry);
    setResult(execState.result);
    if (execState.phase === 'done') {
      void refresh();
    }
  }, [execState.phase, execState.result, refresh, setResult, state.raw_intent, state.selected_plan]);

  const handleSelectPlan = (plan: Parameters<typeof selectPlan>[0]) => {
    selectPlan(plan);
    void executePlan(plan, address);
  };

  const handleReset = () => {
    lastSavedResultKeyRef.current = null;
    setDraftIntent('');
    reset();
    resetExecution();
    void refresh();
  };

  const handleActionIntent = (intent: string) => {
    setDraftIntent(intent);
    submitIntent(intent);
  };

  const handlePresetSelect = (intent: string) => {
    setDraftIntent(intent);
    submitIntent(intent);
  };

  const showExecution = state.phase === 'executing' || execState.phase !== 'idle';
  let displayPhase: FlowPhase = state.phase;
  if (showExecution && execState.phase !== 'done' && execState.phase !== 'error') displayPhase = 'executing';
  if ((execState.phase === 'done' || execState.phase === 'error') && execState.result) displayPhase = 'result';

  const showDashboard = state.phase === 'input' && execState.phase === 'idle';
  const blockingResult = useMemo(
    () => execState.result && (execState.phase === 'done' || execState.phase === 'error'),
    [execState.phase, execState.result],
  );
  const activePath = useMemo(
    () => resolveLivePath({ draftIntent, parsedIntent: state.parse_result?.selected ?? null, selectedNode }),
    [draftIntent, selectedNode, state.parse_result],
  );
  const highlightedNodes = useMemo(() => getHighlightedNodesForPath(activePath), [activePath]);
  const routeExplanation = useMemo(() => getRouteExplanation(activePath), [activePath]);

  return (
    <div className="flex flex-col min-h-screen">
      <Header
        mode={mode}
        onModeToggle={() => setMode((current) => (current === 'testnet' ? 'mainnet' : 'testnet'))}
        onHistoryClick={() => router.push('/history')}
      />

      <main className="flex-1 flex flex-col px-3 sm:px-4 pt-[4.5rem] sm:pt-20 pb-6 sm:pb-8">
        {isConnected && !showDashboard && (
          <div className="w-full max-w-4xl mx-auto mb-6 mt-4">
            <PhaseBar
              currentPhase={displayPhase}
              onBack={() => {
                if (execState.phase !== 'idle') resetExecution();
                goBack();
              }}
            />
          </div>
        )}

        {!isConnected && (
          <div className="flex-1 flex items-center justify-center">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={transition}
              className="w-full max-w-7xl mx-auto space-y-4 sm:space-y-5"
            >
              <div className="space-y-2 sm:space-y-3">
                <IntentInput value={draftIntent} onChange={setDraftIntent} onSubmit={submitIntent} />
                <QuickActions onAction={handleActionIntent} />
              </div>
              <HeroPanel
                mode={mode}
                selectedNode={selectedNode}
                onSelectNode={setSelectedNode}
                draftIntent={draftIntent}
                parsedIntent={state.parse_result?.selected ?? null}
                onPresetSelect={handlePresetSelect}
              />
              <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-4 sm:gap-5 items-start">
                <EcosystemMap
                  mode={mode}
                  selectedNode={selectedNode}
                  highlightedNodes={highlightedNodes}
                  onSelectNode={setSelectedNode}
                  portfolio={null}
                  isConnected={false}
                />
                <ChainDetailPanel
                  selectedNode={selectedNode}
                  portfolio={null}
                  mode={mode}
                  onAction={handleActionIntent}
                  venusMarkets={venusMarkets}
                  venusLoading={venusLoading}
                  venusError={venusError}
                  activePath={activePath}
                  routeExplanation={routeExplanation}
                />
              </div>
            </motion.div>
          </div>
        )}

        {isConnected && showDashboard && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={transition}
            className="w-full max-w-7xl mx-auto mt-3 sm:mt-4 space-y-4 sm:space-y-5"
          >
            <div className="space-y-2 sm:space-y-3">
              <IntentInput value={draftIntent} onChange={setDraftIntent} onSubmit={submitIntent} />
              <QuickActions onAction={handleActionIntent} />
            </div>
            <HeroPanel
              mode={mode}
              selectedNode={selectedNode}
              onSelectNode={setSelectedNode}
              draftIntent={draftIntent}
              parsedIntent={state.parse_result?.selected ?? null}
              onPresetSelect={handlePresetSelect}
            />
            <div className="grid grid-cols-1 lg:grid-cols-[1.35fr_0.65fr] gap-4 sm:gap-5">
              <EcosystemMap
                mode={mode}
                selectedNode={selectedNode}
                highlightedNodes={highlightedNodes}
                onSelectNode={setSelectedNode}
                portfolio={portfolio}
                isConnected={isConnected}
              />
              <ChainDetailPanel
                selectedNode={selectedNode}
                portfolio={portfolio}
                mode={mode}
                onAction={handleActionIntent}
                venusMarkets={venusMarkets}
                venusLoading={venusLoading}
                venusError={venusError}
                activePath={activePath}
                routeExplanation={routeExplanation}
              />
            </div>

            {portfolioError && (
              <div className="px-4 py-3 border-[3px] border-black bg-[#FF5733] text-white font-mono text-[10px] font-bold shadow-[3px_3px_0_#000]">
                {portfolioError}
              </div>
            )}

            <RecentHistory onHistoryClick={() => router.push('/history')} />

            {portfolioLoading && (
              <div className="font-mono text-[10px] font-black uppercase tracking-[2px] text-[#666]">
                Refreshing live balances...
              </div>
            )}
          </motion.div>
        )}

        {isConnected && !showDashboard && (
          <div className="flex-1 flex items-center justify-center">
            <AnimatePresence mode="wait">
              {state.phase === 'parsing' && !showExecution && (
                <motion.div
                  key="parsing"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={transition}
                  className="w-full"
                >
                  <ParseAnimation rawIntent={state.raw_intent} />
                </motion.div>
              )}

              {state.phase === 'parsed' && state.edited_intent && state.parse_result && !showExecution && (
                <motion.div
                  key="parsed"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={transition}
                  className="w-full"
                >
                  <ParsedFields
                    intent={state.edited_intent}
                    ambiguities={state.parse_result.ambiguities}
                    onConfirm={() => void confirmIntent()}
                    onRevise={goBack}
                  />
                </motion.div>
              )}

              {state.phase === 'planning' && !showExecution && (
                <motion.div
                  key="planning"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={transition}
                  className="w-full space-y-4"
                >
                  {state.error && (
                    <div className="max-w-2xl mx-auto px-4 py-3 border-[3px] border-black bg-[#FF5733] text-white font-mono text-[10px] font-bold shadow-[3px_3px_0_#000]">
                      {state.error}
                    </div>
                  )}
                  {state.plans.length > 0 ? (
                    <PlanCards plans={state.plans} onSelect={handleSelectPlan} />
                  ) : (
                    <div className="flex flex-col items-center gap-3">
                      <AgentIcon expression="thinking" size="lg" />
                      <div className="font-mono text-[10px] font-black uppercase tracking-[2px] text-[#666]">
                        Generating executable routes...
                      </div>
                    </div>
                  )}
                </motion.div>
              )}

              {showExecution && !blockingResult && (
                <motion.div
                  key="execution"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={transition}
                  className="w-full"
                >
                  <ExecutionView steps={execState.steps} phase={execState.phase} error={execState.error} mode={mode} />
                </motion.div>
              )}

              {blockingResult && state.selected_plan && execState.result && (
                <motion.div
                  key="result"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={transition}
                  className="w-full"
                >
                  <ResultSummary
                    result={execState.result}
                    plan={state.selected_plan}
                    rawIntent={state.raw_intent}
                    onNewIntent={handleReset}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </main>
    </div>
  );
}
