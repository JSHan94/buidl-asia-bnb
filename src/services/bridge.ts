import { parseAbi, type Address } from 'viem';
import type { NetworkMode } from '../config/networks';
import { getChainConfig } from '../config/networks';
import { PROTOCOLS } from '../config/protocols';
import { getPublicClient, getWalletClient, switchOrAddChain } from './wallet';

const BRIDGE_ABI = parseAbi([
  'function depositETH(uint32 _minGasLimit, bytes _extraData) payable',
]);

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function executeBridgeDeposit(params: { account: Address; mode: NetworkMode; amountWei: bigint }) {
  const { account, mode, amountWei } = params;
  await switchOrAddChain(mode, 'bsc');

  const walletClient = getWalletClient(mode, 'bsc');
  const l1Client = getPublicClient(mode, 'bsc');
  const l2Client = getPublicClient(mode, 'opbnb');
  const chain = getChainConfig('bsc', mode).chain;
  const before = await l2Client.getBalance({ address: account });

  const hash = await walletClient.writeContract({
    account,
    chain,
    address: PROTOCOLS.opbnb_bridge.proxy[mode],
    abi: BRIDGE_ABI,
    functionName: 'depositETH',
    args: [200_000, '0x'],
    value: amountWei,
  });

  await l1Client.waitForTransactionReceipt({ hash });

  let verified = false;
  for (let attempt = 0; attempt < 12; attempt += 1) {
    await sleep(5_000);
    const current = await l2Client.getBalance({ address: account });
    if (current > before) {
      verified = true;
      break;
    }
  }

  return {
    hash,
    verification: verified
      ? 'Detected a higher native balance on opBNB after bridge deposit.'
      : 'Deposit confirmed on BNB Chain; opBNB arrival may still be finalizing.',
  };
}
