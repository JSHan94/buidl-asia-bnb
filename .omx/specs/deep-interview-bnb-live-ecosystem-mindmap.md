# Deep Interview Spec — bnb-live-ecosystem-mindmap

## Metadata
- Timestamp (UTC): 2026-04-05T06:57:47Z
- Profile: standard
- Context type: brownfield
- Final ambiguity: 0.19
- Threshold: 0.20
- Context snapshot: `.omx/context/bnb-live-ecosystem-mindmap-20260405T063312Z.md`

## Clarity breakdown
| Dimension | Score | Notes |
|---|---:|---|
| Intent | 0.95 | User wants a more intuitive hackathon demo surface, not a generic landing page. |
| Outcome | 0.90 | Add a clickable top interaction mindmap focused on live dApp paths. |
| Scope | 0.88 | Keep existing board below; top visual becomes primary storytelling surface. |
| Constraints | 0.82 | Keep text concise, live-service-first, no unnecessary copy. |
| Success criteria | 0.80 | Top visual should clearly communicate path interactions and sync with lower board. |
| Brownfield context | 0.90 | Relevant files and current layout are known. |

## Intent
Make the landing page feel like a hackathon-ready product demo that quickly communicates how live BNB dApps interact, instead of feeling like a generic marketing page with too much text.

## Desired Outcome
Introduce a new **top, clickable, mindmap-style interaction component** that visually shows live dApp paths and helps users understand how actions flow across services. The current ecosystem board remains below as a secondary layer.

## In Scope
- Add a new top visual interaction component above the current board
- Make the new top component clickable
- Sync clicks in the top component with the lower board / selected-node state
- Limit the top visual to live interaction paths only
- Reduce unnecessary on-screen text
- Keep the overall presentation concise and hackathon-appropriate

## Out of Scope / Non-goals
- Do not include showcase-only ecosystems in the top mindmap
- Do not add new execution logic in this pass
- Do not overload the top visual with long descriptions
- Do not replace the lower ecosystem board entirely

## Decision Boundaries
OMX may decide without further confirmation:
- Exact copy trimming needed to keep the UI concise
- Exact visual styling of the top mindmap as long as it remains clearly interactive
- Exact component structure used to sync selection with the board below
- Small hackathon-oriented presentation choices that reduce clutter and improve clarity

## Constraints
- Prioritize live services over broader ecosystem coverage in the top visual
- The top visual should focus on paths/interactions, not static ecosystem inventory
- Keep visible copy minimal and useful
- Preserve the current board below as a supporting exploration layer

## Required First Paths
The new top visual should initially focus on these live paths:
1. **BNB Chain → PancakeSwap → Venus**
2. **BNB Chain → opBNB Bridge → opBNB**
3. **BNB Chain → PancakeSwap → wallet hold**

## Testable Acceptance Criteria
- A new top interaction component exists above the current ecosystem board
- The top component is clickable
- Clicking a path or node updates / drives the selected ecosystem state used below
- The top component shows only the approved live paths listed above
- Showcase-only ecosystems do not appear in the top mindmap
- Visible copy is reduced versus the current presentation and remains English-only
- The lower ecosystem board still exists below the new top component

## Assumptions Exposed + Resolutions
- **Assumption:** The user wanted more ecosystem breadth at the top.
  - **Resolution:** No — the top area should emphasize live interaction paths only.
- **Assumption:** The current board should be replaced.
  - **Resolution:** No — it stays below as a secondary layer.
- **Assumption:** The top component might be decorative only.
  - **Resolution:** No — it should be clickable and connected to the lower UI state.

## Brownfield evidence vs inference
- **Evidence:** The current landing page already has a premium hero and a structured ecosystem board.
- **Evidence:** Current ecosystem data is driven by `src/components/network/catalog.ts`.
- **Inference:** The cleanest implementation path is to add a dedicated top interaction component and keep existing lower components intact.

## Technical context findings
Primary touchpoints likely remain:
- `src/app/page.tsx`
- `src/components/layout/HeroPanel.tsx`
- `src/components/network/EcosystemMap.tsx`
- `src/components/network/ChainDetailPanel.tsx`
- `src/components/network/catalog.ts`

## Handoff recommendation
**Recommended next lane:** `$autopilot`

Use this spec as the execution brief and keep the new work tightly constrained to the live path mindmap + copy reduction pass.
