import Image from 'next/image';
import { getEcosystemNode } from '../network/catalog';
import type { EcosystemNodeKey } from '../network/types';

export function ChainIcon({ node, size = 22 }: { node: EcosystemNodeKey; size?: number }) {
  const icon = getEcosystemNode(node);
  return (
    <div
      className="border-2 border-black flex items-center justify-center rounded-[6px] overflow-hidden bg-white"
      style={{ width: size, height: size, boxShadow: `inset 0 0 0 2px ${icon.iconTone}` }}
    >
      <Image
        src={icon.logoSrc}
        alt={`${icon.title} logo`}
        width={Math.round(size * 0.74)}
        height={Math.round(size * 0.74)}
        className="object-contain"
        unoptimized
      />
    </div>
  );
}
