interface AgentIconProps {
  size?: 'sm' | 'md' | 'lg';
  expression?: 'neutral' | 'happy' | 'thinking' | 'warning';
}

const SIZE_MAP = {
  sm: 28,
  md: 44,
  lg: 72,
} as const;

export function AgentIcon({ size = 'md', expression = 'neutral' }: AgentIconProps) {
  const px = SIZE_MAP[size];
  const mouth = {
    neutral: 'M26 31 H46',
    happy: 'M24 28 Q36 40 48 28',
    thinking: 'M28 34 Q40 29 44 34',
    warning: 'M26 34 Q36 24 46 34',
  }[expression];

  return (
    <svg width={px} height={px} viewBox="0 0 72 72" aria-hidden="true">
      <rect x="8" y="8" width="56" height="56" fill="#FFDE59" stroke="#000" strokeWidth="4" />
      <rect x="18" y="20" width="12" height="12" fill="#000" />
      <rect x="42" y="20" width="12" height="12" fill="#000" />
      <path d={mouth} stroke="#000" strokeWidth="4" fill="none" strokeLinecap="round" />
      <rect x="4" y="12" width="6" height="18" fill="#000" />
      <rect x="62" y="12" width="6" height="18" fill="#000" />
    </svg>
  );
}
