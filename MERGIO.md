# Mergio snapshot: Demo Credit Wallet Service

This is a **frozen copy** of [macbrina/demo-credit-wallet-service](https://github.com/macbrina/demo-credit-wallet-service)
at commit `df8c376`, used for the Mergio **JavaScript track, Level 1**.
It is MIT licensed: the original `LICENSE` and copyright stay in place.

## What Mergio changed

| Change | Why |
| --- | --- |
| SQLite (`better-sqlite3`) instead of MySQL, pool of 2 connections | Runs with `npm ci`, no database server to install |
| `jest.globalSetup.js` creates a fresh, migrated test database | Every test run starts clean |
| Date filter in `getAllTransactions` compares text dates | SQLite stores timestamps as text |
| Lendsqr Karma check uses a local fake unless `KARMA_CHECK=live` | Tests never call the internet or need an API key |
| Added `.env.example` | Shows which settings exist (no secrets) |
| `jest --forceExit` and a 30 s test timeout | Tests finished but jest hung; slow machines timed out |
| Messages show Ghana cedis (`GH₵`) instead of naira | Mergio learners are mostly in Ghana |
| Added `.github/workflows/mergio-check.yml` | One simple check: the test suite on every PR |

Nothing else in `src/` was changed. Known bugs were left in on purpose: they are Mergio tasks.

## Run it

```bash
npm ci
npm test                        # starting state: 22 passed
cp .env.example .env            # Windows: copy .env.example .env
npm run knex:migrate            # creates dev.sqlite3
npm run dev                     # API at http://localhost:3000
```

Open the task on Mergio and do the tasks one at a time.
