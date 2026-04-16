import type { NetworkMode } from '../../config/networks';
import { truncateAddress } from '../../lib/format';
import { useWallet } from '../../providers/WalletProvider';
import { AgentIcon } from '../ui/AgentIcon';

export function Header({ mode, onModeToggle, onHistoryClick }: { mode: NetworkMode; onModeToggle: () => void; onHistoryClick?: () => void }) {
  const { address, isConnected, connect, disconnect } = useWallet();

  return (
    <header className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-5 py-3 bg-[#f5f5f0] border-b-[3px] border-black">
      <div className="flex items-center gap-3">
        <AgentIcon size="sm" expression="neutral" />
        <div>
          <div className="font-mono text-sm font-black uppercase tracking-[3px]">BNB Intent Grid</div>
          <div className="font-mono text-[9px] font-bold uppercase tracking-[2px] text-[#999]">Parse → plan → execute</div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={onModeToggle}
          className="px-3 py-1.5 border-[3px] border-black bg-white font-mono text-[8px] font-black uppercase tracking-[2px] shadow-[2px_2px_0_#000] transition-all"
        >
          {mode === 'testnet' ? '★ Testnet' : 'Mainnet'}
        </button>

        {onHistoryClick && (
          <button onClick={onHistoryClick} className="font-mono text-[10px] font-bold uppercase tracking-[2px] text-[#999] hover:text-black">
            History
          </button>
        )}

        {isConnected ? (
          <>
            <div className="px-3 py-2 border-[3px] border-black bg-black text-[#CCFF00] font-mono text-[10px] font-black uppercase tracking-[2px] shadow-[3px_3px_0_#000]">
              {truncateAddress(address)}
            </div>
            <button onClick={disconnect} className="px-2 py-2 font-mono text-[9px] font-black uppercase tracking-[2px] text-[#999] hover:text-[#FF5733]">
              Disconnect
            </button>
          </>
        ) : (
          <button
            onClick={() => void connect()}
            className="px-4 py-2 border-[3px] border-black bg-[#FF5733] text-white font-mono text-[10px] font-black uppercase tracking-[2px] shadow-[3px_3px_0_#000] hover:shadow-[5px_5px_0_#000] hover:translate-x-[-2px] hover:translate-y-[-2px] transition-all"
          >
            Connect Wallet
          </button>
        )}
      </div>
    </header>
  );
}
