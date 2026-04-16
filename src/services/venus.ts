import { erc20Abi, parseAbi, type Address } from 'viem';
import type { NetworkMode } from '../config/networks';
import { getChainConfig } from '../config/networks';
import { getToken, getVenusVToken } from '../config/protocols';
import { getPublicClient, getWalletClient, switchOrAddChain, waitForReceipt } from './wallet';

const VBNB_ABI = parseAbi([
  'function mint() payable',
  'function balanceOf(address owner) view returns (uint256)',
]);

const VTOKEN_ABI = parseAbi([
  'function mint(uint256 mintAmount) returns (uint256)',
  'function balanceOf(address owner) view returns (uint256)',
]);

async function ensureAllowance(params: { account: Address; mode: NetworkMode; tokenAddress: Address; spender: Address; amountWei: bigint }) {
  const { account, mode, tokenAddress, spender, amountWei } = params;
  const client = getPublicClient(mode, 'bsc');
  const walletClient = getWalletClient(mode, 'bsc');
  const chain = getChainConfig('bsc', mode).chain;

  const allowance = await client.readContract({
    address: tokenAddress,
    abi: erc20Abi,
    functionName: 'allowance',
    args: [account, spender],
  });

  if (allowance >= amountWei) return;

  const hash = await walletClient.writeContract({
    account,
    chain,
    address: tokenAddress,
    abi: erc20Abi,
    functionName: 'approve',
    args: [spender, amountWei],
  });

  await waitForReceipt(mode, 'bsc', hash);
}

export async function executeVenusSupply(params: { account: Address; mode: NetworkMode; symbol: string; amountWei: bigint }) {
  const { account, mode, symbol, amountWei } = params;
  await switchOrAddChain(mode, 'bsc');

  const walletClient = getWalletClient(mode, 'bsc');
  const client = getPublicClient(mode, 'bsc');
  const chain = getChainConfig('bsc', mode).chain;
  const vToken = getVenusVToken(symbol, mode);

  if (!vToken) {
    throw new Error(`Venus supply is not configured for ${symbol}.`);
  }

  let hash;

  if (symbol.toUpperCase() === 'BNB') {
    const before = await client.readContract({
      address: vToken,
      abi: VBNB_ABI,
      functionName: 'balanceOf',
      args: [account],
    });

    hash = await walletClient.writeContract({
      account,
      chain,
      address: vToken,
      abi: VBNB_ABI,
      functionName: 'mint',
      args: [],
      value: amountWei,
    });

    await client.waitForTransactionReceipt({ hash });

    const after = await client.readContract({
      address: vToken,
      abi: VBNB_ABI,
      functionName: 'balanceOf',
      args: [account],
    });

    return {
      hash,
      verification: after > before
        ? 'vBNB balance increased after supply.'
        : 'Supply transaction confirmed; vBNB balance verification was inconclusive.',
    };
  }

  const token = getToken(symbol, mode, 'bsc');
  if (!token?.address) {
    throw new Error(`Unsupported Venus asset: ${symbol}.`);
  }

  await ensureAllowance({
    account,
    mode,
    tokenAddress: token.address,
    spender: vToken,
    amountWei,
  });

  const before = await client.readContract({
    address: vToken,
    abi: VTOKEN_ABI,
    functionName: 'balanceOf',
    args: [account],
  });

  hash = await walletClient.writeContract({
    account,
    chain,
    address: vToken,
    abi: VTOKEN_ABI,
    functionName: 'mint',
    args: [amountWei],
  });

  await client.waitForTransactionReceipt({ hash });

  const after = await client.readContract({
    address: vToken,
    abi: VTOKEN_ABI,
    functionName: 'balanceOf',
    args: [account],
  });

  return {
    hash,
    verification: after > before
      ? `v${symbol.toUpperCase()} position increased after supply.`
      : 'Supply transaction confirmed; vToken verification was inconclusive.',
  };
}
