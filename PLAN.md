# Amboras Public Reimplementation Plan

## Scope

Build an original, clean-room TypeScript web app inspired only by public descriptions of an AI-assisted ecommerce selling automation product. The app will use synthetic data, mock integrations, and no copied proprietary source, private data, trademarks, logos, branding assets, or marketing copy.

## Public Inputs

- YC public company page: AI-assisted ecommerce automation, autonomous storefront optimization, analytics reading, testing offers, and product/store operations.
- Public website: prompt-based store setup, bulk catalog import, AI-style product management, generative A/B testing, first-party analytics, checkout/integration concepts, and autonomous optimization framing.

## Deliverables

- Runnable TypeScript web app.
- Onboarding flow for business profile, goals, and selling channels.
- Inventory/listing setup with editable synthetic products.
- AI-style listing recommendations for title, offer, pricing, copy, tests, and channel actions.
- Campaign/autopilot workflow with approval gates and simulated automation state.
- Customer/message simulator for buyer inquiries and suggested responses.
- Marketplace/mock integration settings for ecommerce, payment, analytics, and messaging channels.
- Performance dashboard with synthetic funnel, revenue, conversion, and experiment metrics.
- Audit/history timeline of automated and user-approved actions.
- Seed data and clean-room disclaimer surfaced in the UI and docs.
- Basic tests/validation covering recommendation generation and state simulation.

## Implementation Steps

1. Create a Vite + React + TypeScript app skeleton with scripts for development, build, and tests.
2. Define typed seed data for products, campaigns, messages, integrations, metrics, and audit events.
3. Implement deterministic recommendation and simulation logic in pure TypeScript for testability.
4. Build a single-page product console with sections for onboarding, inventory, recommendations, autopilot, simulator, integrations, dashboard, audit, and disclaimers.
5. Add responsive styling with an original visual design and no external assets.
6. Add Vitest tests for core recommendation/autopilot behavior.
7. Validate with typecheck, tests, and production build.
8. Commit and push the result to `main`.

## GitHub Project Tasks

Attempt to create task items in GitHub Project #7 for planning, implementation, validation, and final handoff. If `gh` lacks authentication or permissions, document the blocker in the final response.

## Clean-Room Notes

- All product names, metrics, buyer messages, and storefront examples are synthetic.
- Integrations are mocked and do not connect to external commerce, payment, AI, analytics, or marketplace services.
- The app is not affiliated with the referenced company and does not use their brand identity, logos, assets, private systems, or proprietary implementation details.
