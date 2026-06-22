# Agent instructions — WhatsPidelo Merchant Frontend

## Security (mandatory)

All code, features, and dependencies in this repository **must comply with OWASP** (Top 10 and applicable ASVS controls for a React admin SPA).

See `.cursor/rules/owasp-security.mdc` for the project checklist. Do not merge work that knowingly violates these rules without documenting the exception and risk.

## Documentation

Product and implementation docs live in `docs/`. Start with `docs/WHATSPIDELO_MERCHANT_HANDOFF.md`.

## Scope

- **This repo:** merchant L2 (`/account/*`), L3 store admin, L4 vitrina (`/:storeSlug`)
- **Not this repo:** staff panel (`/platform/*`) — see [Brou-frontend](https://github.com/Jebzel/Brou-frontend)
