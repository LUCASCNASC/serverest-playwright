# API tests

**Languages / Idiomas:** English | [Português](README.pt-BR.md)

This directory is reserved for standalone API specs and currently contains no runnable tests. The clients in `src/api` support E2E data setup, cleanup, and assertions; they are not independent API coverage.

Organize API scenarios by resource, for example `users.spec.ts` and `login.spec.ts`. Use the clients in `src/api` and data factories in `src/data`.
