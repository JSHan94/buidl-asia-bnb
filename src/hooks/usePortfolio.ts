'use client';

import { useCallback, useEffect, useState } from 'react';
import type { Address } from 'viem';
import type { NetworkMode } from '../config/networks';
import { fetchPortfolio, type PortfolioSnapshot } from '../services/balances';

interface PortfolioState {
  loading: boolean;
  portfolio: PortfolioSnapshot | null;
  error: string | null;
}

export function usePortfolio(address: Address | undefined, mode: NetworkMode) {
  const [state, setState] = useState<PortfolioState>({
    loading: false,
    portfolio: null,
    error: null,
  });

  const refresh = useCallback(async () => {
    if (!address) {
      setState({ loading: false, portfolio: null, error: null });
      return;
    }

    setState((prev) => ({ ...prev, loading: true, error: null }));
    try {
      const portfolio = await fetchPortfolio(address, mode);
      setState({ loading: false, portfolio, error: null });
    } catch (error) {
      setState({
        loading: false,
        portfolio: null,
        error: error instanceof Error ? error.message : 'Failed to load balances.',
      });
    }
  }, [address, mode]);

  useEffect(() => {
    let cancelled = false;

    if (!address) {
      return () => {
        cancelled = true;
      };
    }

    fetchPortfolio(address, mode)
      .then((portfolio) => {
        if (!cancelled) setState({ loading: false, portfolio, error: null });
      })
      .catch((error) => {
        if (!cancelled) {
          setState({
            loading: false,
            portfolio: null,
            error: error instanceof Error ? error.message : 'Failed to load balances.',
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [address, mode]);

  return address ? { ...state, refresh } : { loading: false, portfolio: null, error: null, refresh };
}
