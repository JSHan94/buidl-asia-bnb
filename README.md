# BNB Intent Grid

A hackathon-grade Next.js app that mirrors the visual flow of the Initia reference project while switching the execution domain to the BNB ecosystem.

## Supported direct actions
- PancakeSwap swaps on BNB Chain
- Venus supply / lending flows
- opBNB bridge deposits from BNB Chain

## Stack
- Next.js 16
- React 19
- Tailwind CSS v4
- framer-motion
- viem

## Commands
```bash
npm install
npm run lint
npm run typecheck
npm run test
npm run build
npm run dev
```

## Notes
- Use an injected EVM wallet such as MetaMask.
- Testnet is the default environment for safer demos.
- Mainnet support is included, but always review the plan and wallet prompts before signing.
