import { createPublicClient, createWalletClient, custom, http, numberToHex, type Address, type EIP1193Provider, type Hash, type PublicClient, type WalletClient } from 'viem';
import type { AppChainKey, NetworkMode } from '../config/networks';
import { getChainConfig } from '../config/networks';

const publicClients = new Map<string, PublicClient>();

function clientKey(mode: NetworkMode, chain: AppChainKey): string {
  return `${mode}:${chain}`;
}

export function getInjectedProvider(): EIP1193Provider | undefined {
  if (typeof window === 'undefined') return undefined;
  return window.ethereum;
}

export async function requestAccounts(): Promise<Address[]> {
  const provider = getInjectedProvider();
  if (!provider) {
    throw new Error('No injected wallet found. Install MetaMask or another EVM wallet.');
  }
  return provider.request({ method: 'eth_requestAccounts' }) as Promise<Address[]>;
}

export async function readCurrentChainId(): Promise<number | null> {
  const provider = getInjectedProvider();
  if (!provider) return null;
  const value = await provider.request({ method: 'eth_chainId' }) as string;
  return Number.parseInt(value, 16);
}

export async function switchOrAddChain(mode: NetworkMode, chainKey: AppChainKey): Promise<void> {
  const provider = getInjectedProvider();
  if (!provider) {
    throw new Error('No injected wallet found.');
  }

  const { chain } = getChainConfig(chainKey, mode);
  const chainIdHex = numberToHex(chain.id);

  try {
    await provider.request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId: chainIdHex }],
    });
  } catch (error) {
    const code = (error as { code?: number }).code;
    if (code !== 4902) throw error;

    await provider.request({
      method: 'wallet_addEthereumChain',
      params: [{
        chainId: chainIdHex,
        chainName: chain.name,
        nativeCurrency: chain.nativeCurrency,
        rpcUrls: chain.rpcUrls.default.http,
        blockExplorerUrls: chain.blockExplorers?.default?.url ? [chain.blockExplorers.default.url] : [],
      }],
    });
  }
}

export function getPublicClient(mode: NetworkMode, chainKey: AppChainKey): PublicClient {
  const key = clientKey(mode, chainKey);
  const cached = publicClients.get(key);
  if (cached) return cached;

  const { chain } = getChainConfig(chainKey, mode);
  const transportUrl = chain.rpcUrls.default.http[0];
  const client = createPublicClient({
    chain,
    transport: http(transportUrl),
  });
  publicClients.set(key, client);
  return client;
}

export function getWalletClient(mode: NetworkMode, chainKey: AppChainKey): WalletClient {
  const provider = getInjectedProvider();
  if (!provider) {
    throw new Error('No injected wallet found.');
  }

  return createWalletClient({
    chain: getChainConfig(chainKey, mode).chain,
    transport: custom(provider),
  });
}

export async function waitForReceipt(mode: NetworkMode, chainKey: AppChainKey, hash: Hash) {
  return getPublicClient(mode, chainKey).waitForTransactionReceipt({ hash });
}

export async function readNativeBalance(mode: NetworkMode, chainKey: AppChainKey, address: Address) {
  return getPublicClient(mode, chainKey).getBalance({ address });
}
