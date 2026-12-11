import { useState } from 'react'
import { METHODS, arrivalPhrase, parseAmount, quote, type Activity, type MethodId } from './model'
import { AmountEntry, Deposit, Home, MethodPicker, Review, Status, type CardOutcome, type StatusResult } from './screens'

type Route = 'home' | 'method' | 'amount' | 'review' | 'status' | 'deposit'

const INITIAL_ACTIVITY: Activity[] = [
  { id: 'a3', title: 'Yield earned', amount: 4.12, status: 'complete', note: 'Nov 30' },
  { id: 'a2', title: 'Card purchase · Café Tacuba', amount: -18.4, status: 'complete', note: 'Nov 28' },
  { id: 'a1', title: 'Bank transfer', amount: 1200, status: 'complete', note: 'Nov 21' },
]
const INITIAL_BALANCE = 1248.62

export default function App() {
  const [route, setRoute] = useState<Route>('home')
  const [methodId, setMethodId] = useState<MethodId>('card')
  const [amountInput, setAmountInput] = useState('')
  const [outcome, setOutcome] = useState<CardOutcome>('approved')
  const [balance, setBalance] = useState(INITIAL_BALANCE)
  const [activity, setActivity] = useState<Activity[]>(INITIAL_ACTIVITY)
  const [attempt, setAttempt] = useState(0) // remounts Status on retry

  const method = METHODS[methodId]
  const q = quote(method, parseAmount(amountInput))

  function finish(result: StatusResult) {
    const entry: Activity = {
      id: `t${Date.now()}`,
      title: `${method.label} · ${method.detail}`,
      amount: q.amount,
      status: result,
      note: result === 'pending' ? `Available ${arrivalPhrase(q)}` : result === 'failed' ? 'Declined by your bank' : 'Just now',
    }
    if (result === 'complete') setBalance((b) => b + q.amount)
    setActivity((a) => [entry, ...a])
    setAmountInput('')
    setRoute('home')
  }

  function reset() {
    setRoute('home')
    setAmountInput('')
    setBalance(INITIAL_BALANCE)
    setActivity(INITIAL_ACTIVITY)
    setMethodId('card')
  }

  let screen
  switch (route) {
    case 'home':
      screen = (
        <Home
          available={balance}
          activity={activity}
          pending={activity.filter((a) => a.status === 'pending')}
          onAdd={() => setRoute('method')}
        />
      )
      break
    case 'method':
      screen = (
        <MethodPicker
          onBack={() => setRoute('home')}
          onPick={(id) => {
            setMethodId(id)
            setRoute(id === 'wallet' ? 'deposit' : 'amount')
          }}
        />
      )
      break
    case 'amount':
      screen = (
        <AmountEntry
          method={method}
          value={amountInput}
          onChange={setAmountInput}
          onBack={() => setRoute('method')}
          onContinue={() => setRoute('review')}
          onSwitchMethod={setMethodId}
        />
      )
      break
    case 'review':
      screen = <Review method={method} q={q} onBack={() => setRoute('amount')} onConfirm={() => setRoute('status')} />
      break
    case 'status':
      screen = (
        <Status
          key={`${methodId}-${attempt}`}
          method={method}
          q={q}
          outcome={outcome}
          onFinish={finish}
          onRetry={() => setAttempt((n) => n + 1)}
          onRetryWithBank={() => {
            setMethodId('bank')
            setRoute('review')
          }}
        />
      )
      break
    case 'deposit':
      screen = <Deposit onBack={() => setRoute('method')} />
      break
  }

  return (
    <div className="stage">
      <main className="phone" aria-label="Prototype">
        {screen}
      </main>

      <aside className="panel" aria-label="Prototype notes and controls">
        <p className="panel-kicker">Concept prototype</p>
        <h2 className="panel-title">Add money to a self-custodial Money Account</h2>
        <p>
          A study in making fees, timing and failure feel clear and trustworthy. Built in React and TypeScript, with
          an AI coding agent as a collaborator.
        </p>

        <fieldset className="panel-controls">
          <legend>Card outcome</legend>
          {(['approved', 'declined'] as const).map((o) => (
            <label key={o} className="radio">
              <input type="radio" name="outcome" checked={outcome === o} onChange={() => setOutcome(o)} />
              {o === 'approved' ? 'Approved' : 'Declined by bank'}
            </label>
          ))}
        </fieldset>
        <button className="btn btn-secondary" onClick={reset}>
          Reset prototype
        </button>

        <h3>Things to try</h3>
        <ul>
          <li>Card, then type $2,000. You'll hit the daily limit, with a one-tap switch to bank.</li>
          <li>Set the card to "Declined" and see how the failure is handled.</li>
          <li>Pay by bank transfer, then look at the pending balance on home.</li>
          <li>From another wallet: the address stays hidden until you pick a network.</li>
        </ul>
      </aside>
    </div>
  )
}
