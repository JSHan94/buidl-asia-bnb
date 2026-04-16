# Autopilot Spec — bnb-hackathon demo capture

## Goal
Produce a roughly 5-minute demo script and a recorded app walkthrough video for the BNB Intent Grid project using only local/free tooling where possible.

## Demo constraints
- No Anthropic / paid external narration tooling assumed
- Local Codex CLI and local browser/runtime only
- Actual wallet-signed transactions are out of scope for this pass
- Because `ffmpeg` is unavailable, the practical capture target is a `.webm` recording rather than a fully muxed `.mp4`

## Demo focus
- Landing / hero UI
- Quick actions and natural-language input
- Live interaction map updates
- Ecosystem map and protocol cards
- Parsed intent / plan generation flow if reachable without wallet
- History route and safety rails

## Deliverables
- `demo/demo_script_5min.md`
- `demo/record_demo.py`
- `demo/output/bnb_intent_grid_demo_quick.webm`
- `demo/output/bnb_intent_grid_demo_5min.webm` (if full recording succeeds)
