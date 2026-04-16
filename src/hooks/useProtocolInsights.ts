'use client';

import { useEffect, useState } from 'react';
import type { NetworkMode } from '../config/networks';
import { fetchVenusMarketInsights, type VenusMarketInsight } from '../services/venus-insights';

interface ProtocolInsightsState {
  mode: NetworkMode | null;
  venusMarkets: VenusMarketInsight[];
  venusError: string | null;
  venusUpdatedAt: number | null;
}

export function useProtocolInsights(mode: NetworkMode) {
  const [state, setState] = useState<ProtocolInsightsState>({
    mode: null,
    venusMarkets: [],
    venusError: null,
    venusUpdatedAt: null,
  });

  useEffect(() => {
    let cancelled = false;

    fetchVenusMarketInsights(mode)
      .then((venusMarkets) => {
        if (!cancelled) {
          setState({
            mode,
            venusMarkets,
            venusError: null,
            venusUpdatedAt: Date.now(),
          });
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setState({
            mode,
            venusMarkets: [],
            venusError: error instanceof Error ? error.message : 'Failed to load Venus markets.',
            venusUpdatedAt: Date.now(),
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [mode]);

  return {
    venusMarkets: state.mode === mode ? state.venusMarkets : [],
    venusError: state.mode === mode ? state.venusError : null,
    venusUpdatedAt: state.mode === mode ? state.venusUpdatedAt : null,
    venusLoading: state.mode !== mode,
  };
}
