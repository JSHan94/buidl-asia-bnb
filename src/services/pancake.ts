import { erc20Abi, formatUnits, parseAbi, type Address, type Hash } from 'viem';
import type { NetworkMode } from '../config/networks';
import { getChainConfig } from '../config/networks';
import { PROTOCOLS, getToken, getWrappedNativeToken } from '../config/protocols';
import { getPublicClient, getWalletClient, switchOrAddChain, waitForReceipt } from './wallet';

const ROUTER_ABI = parseAbi([
  'function getAmountsOut(uint256 amountIn, address[] memory path) view returns (uint256[] memory amounts)',
  'function swapExactETHForTokens(uint256 amountOutMin, address[] calldata path, address to, uint256 deadline) payable returns (uint256[] memory amounts)',
  'function swapExactTokensForETH(uint256 amountIn, uint256 amountOutMin, address[] calldata path, address to, uint256 deadline) returns (uint256[] memory amounts)',
  'function swapExactTokensForTokens(uint256 amountIn, uint256 amountOutMin, address[] calldata path, address to, uint256 deadline) returns (uint256[] memory amounts)',
]);

export interface PancakeQuote {
  amountOut: bigint;
  amountOutFormatted: string;
  path: Address[];
}

function getPath(mode: NetworkMode, inputSymbol: string, outputSymbol: string): Address[] {
  const wrapped = getWrappedNativeToken(mode);
  const input = inputSymbol.toUpperCase() === 'BNB' ? wrapped : getToken(inputSymbol, mode, 'bsc');
  const output = outputSymbol.toUpperCase() === 'BNB' ? wrapped : getToken(outputSymbol, mode, 'bsc');

  if (!input?.address || !output?.address) {
    throw new Error(`Unsupported PancakeSwap pair: ${inputSymbol} -> ${outputSymbol}`);
  }

  if (input.address === output.address) {
    throw new Error('Input and output assets are the same.');
  }

  if (input.address === wrapped.address || output.address === wrapped.address) {
    return [input.address, output.address];
  }

  return [input.address, wrapped.address!, output.address];
}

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

  if (allowance >= amountWei) return null;

  const hash = await walletClient.writeContract({
    account,
    chain,
    address: tokenAddress,
    abi: erc20Abi,
    functionName: 'approve',
    args: [spender, amountWei],
  });

  await waitForReceipt(mode, 'bsc', hash);
  return hash;
}

export async function quotePancakeSwap(params: { mode: NetworkMode; inputSymbol: string; outputSymbol: string; amountWei: bigint }): Promise<PancakeQuote> {
  const { mode, inputSymbol, outputSymbol, amountWei } = params;
  const client = getPublicClient(mode, 'bsc');
  const outputToken = getToken(outputSymbol, mode, 'bsc');
  const path = getPath(mode, inputSymbol, outputSymbol);
  const amounts = await client.readContract({
    address: PROTOCOLS.pancakeswap.routerV2[mode],
    abi: ROUTER_ABI,
    functionName: 'getAmountsOut',
    args: [amountWei, path],
  });

  const amountOut = amounts[amounts.length - 1];
  const decimals = outputSymbol.toUpperCase() === 'BNB' ? 18 : outputToken?.decimals ?? 18;

  return {
    amountOut,
    amountOutFormatted: formatUnits(amountOut, decimals),
    path,
  };
}

export async function executePancakeSwap(params: {
  account: Address;
  mode: NetworkMode;
  inputSymbol: string;
  outputSymbol: string;
  amountWei: bigint;
  slippageBps: number;
}) {
  const { account, mode, inputSymbol, outputSymbol, amountWei, slippageBps } = params;
  await switchOrAddChain(mode, 'bsc');

  const walletClient = getWalletClient(mode, 'bsc');
  const client = getPublicClient(mode, 'bsc');
  const chain = getChainConfig('bsc', mode).chain;
  const router = PROTOCOLS.pancakeswap.routerV2[mode];
  const quote = await quotePancakeSwap({ mode, inputSymbol, outputSymbol, amountWei });
  const amountOutMin = (quote.amountOut * BigInt(10_000 - slippageBps)) / 10_000n;
  const deadline = BigInt(Math.floor(Date.now() / 1000) + 60 * 20);

  let hash: Hash;

  if (inputSymbol.toUpperCase() === 'BNB') {
    hash = await walletClient.writeContract({
      account,
      chain,
      address: router,
      abi: ROUTER_ABI,
      functionName: 'swapExactETHForTokens',
      args: [amountOutMin, quote.path, account, deadline],
      value: amountWei,
    });
  } else {
    const inputToken = getToken(inputSymbol, mode, 'bsc');
    if (!inputToken?.address) {
      throw new Error(`Unsupported input token: ${inputSymbol}`);
    }

    await ensureAllowance({
      account,
      mode,
      tokenAddress: inputToken.address,
      spender: router,
      amountWei,
    });

    if (outputSymbol.toUpperCase() === 'BNB') {
      hash = await walletClient.writeContract({
        account,
        chain,
        address: router,
        abi: ROUTER_ABI,
        functionName: 'swapExactTokensForETH',
        args: [amountWei, amountOutMin, quote.path, account, deadline],
      });
    } else {
      hash = await walletClient.writeContract({
        account,
        chain,
        address: router,
        abi: ROUTER_ABI,
        functionName: 'swapExactTokensForTokens',
        args: [amountWei, amountOutMin, quote.path, account, deadline],
      });
    }
  }

  await client.waitForTransactionReceipt({ hash });

  return {
    hash,
    quote,
    verification: outputSymbol.toUpperCase() === 'BNB'
      ? 'Swap receipt confirmed on BNB Chain.'
      : `Router quote previewed ~${quote.amountOutFormatted} ${outputSymbol.toUpperCase()} before execution.`,
  };
}
