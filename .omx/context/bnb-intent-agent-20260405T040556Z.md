# Task Statement
Build a BNB ecosystem intent-driven web app in /Users/jungsuhan/workspace/bnb-hackathon.

## Desired outcome
- Recreate the overall UX/design language and user flow of /Users/jungsuhan/workspace/initia-hackathon.
- Replace Initia-specific logic with BNB ecosystem intent analysis and execution.
- Support multiple BNB dApps/actions and let users connect a wallet, analyze natural-language intent, preview the plan, and execute actions.
- Iterate through build/lint/type/validation loops until stable.

## Known facts / evidence
- Target repo is currently nearly empty except .omx state.
- Reference repo is a Next 16 + React 19 + TypeScript app-router app with intent parsing, planning, and execution UI.
- Reference repo contains reusable structural patterns under src/app, src/components, src/hooks, src/parser, src/planner, src/types.
- Next.js local docs were inspected at node_modules/next/dist/docs/01-app/index.md before implementation.

## Constraints
- Similar design and rough flow to initia-hackathon.
- No explicit permission to add many dependencies; prefer minimal dependencies and browser-native/EIP-1193 integrations.
- Need verification-heavy execution and repeated QA loops.
- Must comply with workspace AGENTS/autopilot instructions.

## Unknowns / open questions
- Which exact BNB dApps/protocols should be first-class integrations.
- Whether execution should target mainnet or testnet by default.
- Which actions can be executed directly without adding heavy SDK dependencies.

## Likely codebase touchpoints
- package.json / Next app scaffold
- src/app/* for pages/layout
- src/components/* for intent, network, planning, execution, results UI
- src/hooks/* for intent flow and wallet/execution state
- src/parser/* for tokenization, keyword maps, extraction
- src/planner/* for action plan generation
- src/services/* for wallet RPC and dApp integrations
- src/config/* and src/types/* for BNB network/protocol metadata
