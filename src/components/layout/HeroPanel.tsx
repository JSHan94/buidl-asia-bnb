'use client';

import type { EcosystemNodeKey } from '../network/types';
import type { NetworkMode } from '../../config/networks';
import { LivePathMindmap } from '../network/LivePathMindmap';
import type { ParsedIntent } from '../../types/intent';

export function HeroPanel({
  mode,
  selectedNode,
  onSelectNode,
  draftIntent,
  parsedIntent,
  onPresetSelect,
}: {
  mode: NetworkMode;
  selectedNode: EcosystemNodeKey | null;
  onSelectNode: (node: EcosystemNodeKey) => void;
  draftIntent: string;
  parsedIntent: ParsedIntent | null;
  onPresetSelect: (intent: string) => void;
}) {
  return (
    <section>
      <LivePathMindmap
        mode={mode}
        selectedNode={selectedNode}
        draftIntent={draftIntent}
        parsedIntent={parsedIntent}
        onSelectNode={onSelectNode}
        onPresetSelect={onPresetSelect}
      />
    </section>
  );
}
