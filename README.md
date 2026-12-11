# Add money: a trust-first funding flow

A concept prototype of how someone adds everyday money to a self-custodial Money Account that earns yield. It runs in code, not as a static mockup.

**Live:** [https://add-money-flow.vercel.app](https://add-money-flow.vercel.app)

## The problem

Funding an account is the moment people decide whether to trust a money product. Most drop-off comes from small doubts:
- What will this cost me?
- When can I use it?
- What happens if it fails?

So the flow answers all three before the user commits.

## Design decisions

- **Fee and timing on every option.** The method picker shows fee and arrival time upfront ("No fee · 1–2 business days", "1.5% fee · Instant"), so the choice is informed, not a guess.
- **A breakdown that updates as you type.** The amount screen separates what lands in the account from what you're charged, so the fee is never hidden in a total.
- **Limits with a way out.** Going over the card's daily limit explains the limit and offers a one-tap switch to bank transfer, keeping the amount the user entered.
- **"What happens next" before confirming.** Review spells out each step, including how the transfer will appear on the bank statement.
- **Honest progress.** The status screen uses a step timeline instead of a spinner. For a bank transfer, the last step stays visibly "upcoming", because it really is days away. Home then shows the money as pending with its date, not as available.
- **Failure that reassures first.** A declined card leads with "No money was taken". It explains the likely cause and offers the free alternative first.
- **Preventing irreversible mistakes.** For crypto deposits, the address stays hidden until a network is chosen, so it can't be copied for the wrong one.
- **Accessibility.** Each screen moves focus to its heading. Status and errors are announced through live regions. The whole flow works by keyboard, and it respects reduced-motion settings.

## Built with

React 19, TypeScript and Vite, with no UI library. All money logic (fees, limits, business-day arrival dates, input parsing) lives in [`src/model.ts`](src/model.ts), so screens never do their own math.

I built it in code from the start, with an AI coding agent as a collaborator. I directed the flow, states and copy. The agent scaffolded components and helped iterate, and I reviewed each screen in the browser and refined it.

## Run it

```bash
npm install
npm run dev
```

_Concept work. Not affiliated with any company. Balances, accounts and addresses are fictional._
