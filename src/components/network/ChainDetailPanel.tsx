import type { NetworkMode } from '../../config/networks';
import type { PortfolioSnapshot } from '../../services/balances';
import { PROTOCOLS } from '../../config/protocols';
import type { VenusMarketInsight } from '../../services/venus-insights';
import type { PathKey } from './LivePathMindmap';
import { getEcosystemNode } from './catalog';
import type { EcosystemNodeKey } from './types';
import { Badge } from '../ui/Badge';
import { ChainIcon } from '../ui/ChainIcon';

function formatAddress(address: string): string {
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export function ChainDetailPanel({
  selectedNode,
  portfolio,
  mode,
  onAction,
  venusMarkets,
  venusLoading,
  venusError,
  activePath,
  routeExplanation,
}: {
  selectedNode: EcosystemNodeKey | null;
  portfolio: PortfolioSnapshot | null;
  mode: NetworkMode;
  onAction: (intent: string) => void;
  venusMarkets: VenusMarketInsight[];
  venusLoading: boolean;
  venusError: string | null;
  activePath?: PathKey | null;
  routeExplanation?: string | null;
}) {
  if (!selectedNode) {
    return (
      <div className="border-[3px] border-black bg-white shadow-[6px_6px_0_#000] p-5 min-h-[360px] flex items-center justify-center text-center font-mono text-[10px] font-black uppercase tracking-[2px] text-[#999]">
        Select a chain or dApp node to inspect routes.
      </div>
    );
  }

  const config = getEcosystemNode(selectedNode);
  const liveBalance = selectedNode === 'bsc' || selectedNode === 'opbnb'
    ? (portfolio?.chains[selectedNode].native.formatted ?? null)
    : null;
  const bscSnapshot = portfolio?.chains.bsc;
  const tokenPositions = bscSnapshot ? [bscSnapshot.native, ...bscSnapshot.tokens].slice(0, 4) : [];
  const executableActions: Partial<Record<EcosystemNodeKey, string[]>> = {
    bsc: ['Swap 0.25 BNB to USDT on PancakeSwap', 'Supply 0.50 BNB to Venus', 'Bridge 0.10 BNB to opBNB'],
    opbnb: ['Bridge 0.10 BNB to opBNB'],
    pancakeswap: ['Swap 0.25 BNB to USDT on PancakeSwap', 'Swap 0.40 BNB to USDC with 0.5% slippage'],
    venus: ['Supply 0.50 BNB to Venus', 'Supply 20 USDT to Venus'],
    opbnb_bridge: ['Bridge 0.10 BNB to opBNB', 'Bridge half of my BNB to opBNB'],
  };
  const protocolAddress = selectedNode === 'pancakeswap'
    ? PROTOCOLS.pancakeswap.routerV2[mode]
    : selectedNode === 'venus'
      ? PROTOCOLS.venus.corePool[mode]
      : selectedNode === 'opbnb_bridge'
        ? PROTOCOLS.opbnb_bridge.proxy[mode]
        : null;
  const accentStyle =
    activePath === 'swap_to_venus'
      ? { background: '#DBEAFE', color: '#1D4ED8' }
      : activePath === 'bridge_to_opbnb'
        ? { background: '#FEF3C7', color: '#B45309' }
        : activePath === 'swap_to_hold'
          ? { background: '#D1FAE5', color: '#047857' }
          : null;

  return (
    <div
      className="border-[3px] border-black bg-white shadow-[6px_6px_0_#000] p-4 sm:p-5 min-h-[360px] flex flex-col gap-3 sm:gap-4"
      style={activePath && accentStyle ? { boxShadow: `6px 6px 0 ${accentStyle.color}` } : undefined}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-4">
          <div className="border-[3px] border-black bg-white shadow-[3px_3px_0_#000] p-3 shrink-0">
            <ChainIcon node={selectedNode} size={56} />
          </div>
          <div>
            <div className="font-mono text-sm font-black uppercase tracking-[2px]">{config.title}</div>
            <div className="font-mono text-[9px] font-bold text-[#666] uppercase tracking-[1.5px] mt-1">
              {config.subtitle}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge tone={config.capability === 'execute' ? 'lime' : 'white'}>
            {config.capability === 'execute' ? 'Live action' : 'Showcase'}
          </Badge>
          <Badge tone="white">{mode}</Badge>
        </div>
      </div>

      {activePath && routeExplanation && (
        <div
          className="inline-flex w-fit px-3 py-2 border-[3px] border-black font-mono text-[8px] sm:text-[9px] font-black uppercase tracking-[1.5px] shadow-[3px_3px_0_#000]"
          style={accentStyle ?? undefined}
        >
          {routeExplanation}
        </div>
      )}

      <p className="font-mono text-[10px] font-bold leading-relaxed text-[#555]">{config.description}</p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {(liveBalance || selectedNode === 'bsc' || selectedNode === 'opbnb') && (
          <div className="h-full border-2 border-black p-3 bg-[#f9f9f9] flex flex-col">
            <div className="font-mono text-[8px] font-black uppercase tracking-[2px] text-[#999]">Balance</div>
            <div className="font-mono text-lg font-black">{liveBalance ? `${Number(liveBalance).toFixed(4)} BNB` : '—'}</div>
          </div>
        )}
        {!liveBalance && (
          <div className="h-full border-2 border-black p-3 bg-[#f9f9f9] flex flex-col">
            <div className="font-mono text-[8px] font-black uppercase tracking-[2px] text-[#999]">Focus</div>
            <div className="font-mono text-[10px] font-bold mt-1">{config.subtitle}</div>
          </div>
        )}
      </div>

      {protocolAddress && (
        <div className="border-2 border-black p-3 bg-[#f7f7f7]">
          <div className="font-mono text-[8px] font-black uppercase tracking-[2px] text-[#999]">Endpoint</div>
          <div className="font-mono text-sm font-black mt-1">{formatAddress(protocolAddress)}</div>
        </div>
      )}

      {tokenPositions.length > 0 && (selectedNode === 'bsc' || selectedNode === 'pancakeswap' || selectedNode === 'venus') && (
        <div className="space-y-2">
          <div className="font-mono text-[9px] font-black uppercase tracking-[3px] text-[#999]">Wallet</div>
          <div className="grid grid-cols-2 gap-2">
            {tokenPositions.map((asset) => (
              <div key={`${asset.symbol}-${asset.address ?? 'native'}`} className="border-2 border-black px-3 py-2 bg-[#f9f9f9]">
                <div className="font-mono text-[8px] font-black uppercase tracking-[2px] text-[#999]">{asset.symbol}</div>
                <div className="font-mono text-[10px] font-black mt-1">{Number(asset.formatted).toFixed(4)}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {config.capability === 'explore' && (
        <div className="border-2 border-black bg-[#f7f7f7] p-3">
          <div className="font-mono text-[10px] font-bold">Showcase-only node.</div>
        </div>
      )}

      {selectedNode === 'venus' && (
        <div className="space-y-2">
          <div className="font-mono text-[9px] font-black uppercase tracking-[3px] text-[#999]">Venus pulse</div>
          <div className="border-2 border-black bg-[#f9f9f9] p-3 space-y-2">
            {venusLoading && <div className="font-mono text-[9px] font-bold text-[#666]">Refreshing Venus API snapshot...</div>}
            {!venusLoading && venusError && <div className="font-mono text-[9px] font-bold text-[#FF5733]">{venusError}</div>}
            {!venusLoading && !venusError && venusMarkets.length === 0 && (
              <div className="font-mono text-[9px] font-bold text-[#666]">No official Venus market feed returned for this network.</div>
            )}
            {venusMarkets.map((market) => (
              <div key={market.symbol} className="border-2 border-black bg-white p-2">
                <div className="font-mono text-[9px] font-black uppercase tracking-[2px]">{market.symbol}</div>
                <div className="grid grid-cols-3 gap-2 mt-2">
                  <div>
                    <div className="font-mono text-[7px] font-black uppercase tracking-[2px] text-[#999]">Supply APR</div>
                    <div className="font-mono text-[10px] font-black">{market.supplyApr.toFixed(2)}%</div>
                  </div>
                  <div>
                    <div className="font-mono text-[7px] font-black uppercase tracking-[2px] text-[#999]">Borrow APR</div>
                    <div className="font-mono text-[10px] font-black">{market.borrowApr.toFixed(2)}%</div>
                  </div>
                  <div>
                    <div className="font-mono text-[7px] font-black uppercase tracking-[2px] text-[#999]">Liquidity</div>
                    <div className="font-mono text-[10px] font-black">${market.liquidityUsd.toFixed(0)}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-col gap-2">
        {(executableActions[selectedNode] ?? []).length > 0 ? (
          executableActions[selectedNode]!.map((intent) => (
            <button
              key={intent}
              onClick={() => onAction(intent)}
              className="w-full min-h-[52px] text-left px-3 py-2 border-[3px] border-black bg-white font-mono text-[9px] font-black uppercase tracking-[1.5px] shadow-[3px_3px_0_#000] hover:shadow-[4px_4px_0_#000] hover:translate-x-[-1px] hover:translate-y-[-1px] transition-all flex items-center"
            >
              {intent}
            </button>
          ))
        ) : (
          <div className="border-2 border-black bg-[#f9f9f9] p-3 font-mono text-[9px] font-bold text-[#666]">
            Use this node as a visual ecosystem anchor, not an execution-first destination.
          </div>
        )}
      </div>
    </div>
  );
}
