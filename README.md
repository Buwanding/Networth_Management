<<<<<<< HEAD
# Worthwise — Net Worth Tracker

React + TypeScript + Vite + Tailwind CSS v4 + Supabase + Redux Toolkit + Redux Saga.

## Setup
1. Install Node.js 20.19+ or 22.12+.
2. `npm install`
3. Copy `.env.example` to `.env.local`.
4. Add your Supabase Project URL and **publishable** key.
5. Run `supabase/migrations/001_initial_schema.sql` in Supabase SQL Editor.
6. In Supabase Authentication, enable Email provider and configure Site URL / Redirect URLs.
7. `npm run dev`

## Build checks
- `npm run typecheck`
- `npm run build`
- `npm run preview`

## Features
- Email/password registration, login, logout, and session restoration.
- Dashboard with net worth, assets, liabilities, loans receivable, bank balances and recent transactions.
- Bank accounts with annual simple-interest estimate and recorded interest.
- Other assets.
- Money lent to others, including principal/interest payment allocation.
- Personal debts and repayments.
- Financial transaction history.
- PHP display currency.

## Security
The browser uses only the Supabase publishable key. Never put a service-role/secret key in VITE_ variables.
RLS policies restrict records to the authenticated owner. Related loan/debt payment ownership is enforced by composite foreign keys.
Financial operations use PostgreSQL functions so payment allocation and balance/transaction records are committed atomically.

## Accounting notes
- Loans receivable count as assets at outstanding principal only. Interest not yet received is not included in net worth.
- Repayments are split into principal and interest. Only the principal reduces the receivable; interest is income.
- Debt repayments are split similarly. Only principal reduces liabilities; interest is an expense.
- Bank interest is a simple-interest estimate; recorded interest entries are what count as realized interest.
- This is a personal tracker, not a bank connection or tax/accounting system.
=======
# Networth_Management
>>>>>>> 1de28297dcbfb224e48d3e33e2675d2ad0250397
