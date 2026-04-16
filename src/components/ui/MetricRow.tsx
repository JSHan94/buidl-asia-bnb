interface MetricRowProps {
  label: string;
  value: string;
  highlight?: boolean;
}

export function MetricRow({ label, value, highlight = false }: MetricRowProps) {
  return (
    <div className="flex items-center justify-between font-mono text-[10px]">
      <span className="font-bold uppercase tracking-[2px] text-[#999]">{label}</span>
      <span className={`font-black ${highlight ? 'text-[#FF5733]' : ''}`}>{value}</span>
    </div>
  );
}
