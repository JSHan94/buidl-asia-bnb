'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Address } from 'viem';
import type { AppChainKey, NetworkMode } from '../config/networks';
import { readCurrentChainId, requestAccounts, switchOrAddChain } from '../services/wallet';

interface WalletContextValue {
  address?: Address;
  chainId?: number | null;
  isConnected: boolean;
  hasProvider: boolean;
  connect: () => Promise<void>;
  disconnect: () => void;
  refresh: () => Promise<void>;
  switchNetwork: (mode: NetworkMode, chainKey: AppChainKey) => Promise<void>;
}

const WalletContext = createContext<WalletContextValue | null>(null);

export function WalletProvider({ children }: { children: ReactNode }) {
  const [address, setAddress] = useState<Address | undefined>();
  const [chainId, setChainId] = useState<number | null>();
  const hasProvider = typeof window !== 'undefined' && Boolean(window.ethereum);

  const refresh = useCallback(async () => {
    if (!window.ethereum) return;

    try {
      const accounts = await window.ethereum.request({ method: 'eth_accounts' }) as Address[];
      setAddress(accounts[0]);
      setChainId(await readCurrentChainId());
    } catch {
      setAddress(undefined);
      setChainId(null);
    }
  }, []);

  const connect = useCallback(async () => {
    const accounts = await requestAccounts();
    setAddress(accounts[0]);
    setChainId(await readCurrentChainId());
  }, []);

  const disconnect = useCallback(() => {
    setAddress(undefined);
  }, []);

  const switchNetwork = useCallback(async (mode: NetworkMode, chainKey: AppChainKey) => {
    await switchOrAddChain(mode, chainKey);
    setChainId(await readCurrentChainId());
  }, []);

  useEffect(() => {
    if (!window.ethereum) return;

    Promise.all([
      window.ethereum.request({ method: 'eth_accounts' }) as Promise<Address[]>,
      readCurrentChainId(),
    ])
      .then(([accounts, currentChainId]) => {
        setAddress(accounts[0]);
        setChainId(currentChainId);
      })
      .catch(() => {
        setAddress(undefined);
        setChainId(null);
      });
  }, []);

  useEffect(() => {
    if (!window.ethereum?.on) return;

    const handleAccountsChanged = (accounts: unknown) => {
      const nextAccounts = Array.isArray(accounts) ? accounts as Address[] : [];
      setAddress(nextAccounts[0]);
    };

    const handleChainChanged = (nextChainId: unknown) => {
      if (typeof nextChainId === 'string') {
        setChainId(Number.parseInt(nextChainId, 16));
      }
    };

    window.ethereum.on('accountsChanged', handleAccountsChanged);
    window.ethereum.on('chainChanged', handleChainChanged);

    return () => {
      window.ethereum?.removeListener?.('accountsChanged', handleAccountsChanged);
      window.ethereum?.removeListener?.('chainChanged', handleChainChanged);
    };
  }, []);

  const value = useMemo(() => ({
    address,
    chainId,
    isConnected: Boolean(address),
    hasProvider,
    connect,
    disconnect,
    refresh,
    switchNetwork,
  }), [address, chainId, connect, disconnect, hasProvider, refresh, switchNetwork]);

  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>;
}

export function useWallet() {
  const value = useContext(WalletContext);
  if (!value) {
    throw new Error('useWallet must be used within WalletProvider');
  }
  return value;
}
