import { useEffect, useState } from 'react'
import {
  APY,
  METHODS,
  arrivalLabel,
  arrivalPhrase,
  feeLabel,
  formatDay,
  formatUSD,
  parseAmount,
  quote,
  displayAmount,
  sanitizeAmountInput,
  validateAmount,
  type Activity,
  type FundingMethod,
  type MethodId,
  type Quote,
} from './model'
import { Arrow, Check, Cross, MethodIcon, Row, Screen } from './ui'

/* ───────────────────────── Home ───────────────────────── */

export function Home(props: {
  available: number
  pending: Activity[]
  activity: Activity[]
  onAdd: () => void
}) {
  const pendingTotal = props.pending.reduce((s, a) => s + a.amount, 0)
  const monthlyYield = (props.available * APY) / 12

  return (
    <section className="screen home">
      <p className="eyebrow">Money Account</p>
      <h1 className="balance" tabIndex={-1}>
        <span className="sr-only">Available balance </span>
        {formatUSD(props.available)}
      </h1>
      {pendingTotal > 0 && (
        <p className="pending-chip">
          <span className="dot" aria-hidden="true" />
          {formatUSD(pendingTotal)} on the way · {props.pending[0].note}
        </p>
      )}

      <div className="yield-card">
        <div>
          <p className="yield-rate">{(APY * 100).toFixed(1)}% APY</p>
          <p className="muted">Earned daily, paid monthly. Withdraw any time.</p>
        </div>
        <p className="yield-earned">
          +{formatUSD(monthlyYield)}
          <span className="muted"> /mo at this balance</span>
        </p>
      </div>

      <button className="btn btn-primary btn-block" onClick={props.onAdd}>
        Add money
      </button>

      <h2 className="section-title">Activity</h2>
      <ul className="activity" aria-label="Recent activity">
        {props.activity.map((a) => (
          <li key={a.id} className={`activity-item is-${a.status}`}>
            <span className={`status-dot is-${a.status}`} aria-hidden="true" />
            <span className="activity-main">
              <span className="activity-title">{a.title}</span>
              <span className="activity-note">{a.note}</span>
            </span>
            <span className="activity-amount">
              {a.status === 'failed' ? '' : a.amount >= 0 ? '+' : ''}
              {a.status === 'failed' ? 'Not charged' : formatUSD(a.amount)}
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}

/* ───────────────────────── Method ───────────────────────── */

const ARRIVAL_COPY: Record<MethodId, string> = {
  bank: '1–2 business days',
  card: 'Instant',
  wallet: '~2 min',
}

export function MethodPicker(props: { onBack: () => void; onPick: (id: MethodId) => void }) {
  return (
    <Screen title="How do you want to add money?" onBack={props.onBack} step="Add money">
      <ul className="method-list">
        {(Object.values(METHODS) as FundingMethod[]).map((m) => (
          <li key={m.id}>
            <button className="method" onClick={() => props.onPick(m.id)}>
              <MethodIcon id={m.id} />
              <span className="method-main">
                <span className="method-label">
                  {m.label}
                  {m.id === 'bank' && <span className="tag">Best for larger amounts</span>}
                </span>
                <span className="method-detail">{m.detail}</span>
                <span className="method-meta">
                  <span>{m.id === 'wallet' ? 'Network fee' : m.feeRate === 0 ? 'No fee' : `${m.feeRate * 100}% fee`}</span>
                  <span aria-hidden="true">·</span>
                  <span>{ARRIVAL_COPY[m.id]}</span>
                </span>
              </span>
              <Arrow />
            </button>
          </li>
        ))}
      </ul>
      <p className="fineprint">
        Fees and timing are shown before you confirm. Nothing is charged until you review.
      </p>
    </Screen>
  )
}

/* ───────────────────────── Amount ───────────────────────── */

const QUICK = [50, 100, 250, 500]

export function AmountEntry(props: {
  method: FundingMethod
  value: string
  onChange: (v: string) => void
  onBack: () => void
  onContinue: () => void
  onSwitchMethod: (id: MethodId) => void
}) {
  const { method } = props
  const amount = parseAmount(props.value)
  const q = quote(method, amount)
  const error = validateAmount(method, amount)
  const ready = amount > 0 && !error

  return (
    <Screen
      title="How much?"
      onBack={props.onBack}
      step={`${method.label} · ${method.detail}`}
      footer={
        <button className="btn btn-primary btn-block" disabled={!ready} onClick={props.onContinue}>
          {ready ? 'Review' : error ? 'Change the amount to continue' : 'Enter an amount'}
        </button>
      }
    >
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (ready) props.onContinue()
        }}
      >
        <label className="amount-field" htmlFor="amount">
          <span className="sr-only">Amount in US dollars</span>
          <span className={`amount-currency${props.value ? '' : ' is-empty'}`} aria-hidden="true">$</span>
          <input
            id="amount"
            className="amount-input"
            inputMode="decimal"
            autoComplete="off"
            placeholder="0"
            value={displayAmount(props.value)}
            size={Math.max(displayAmount(props.value).length, 1)}
            onChange={(e) => props.onChange(sanitizeAmountInput(e.target.value))}
            aria-invalid={!!error}
            aria-describedby="amount-help"
            autoFocus
          />
        </label>
      </form>

      <div id="amount-help" className="amount-help" aria-live="polite">
        {error?.kind === 'below-min' && <p className="error">Minimum is {formatUSD(error.min)}.</p>}
        {error?.kind === 'over-limit' && (
          <div className="error-box">
            <p className="error">
              That's over your remaining card limit today ({formatUSD(error.remaining)} of{' '}
              {formatUSD(error.daily)}).
            </p>
            <button className="btn btn-link" type="button" onClick={() => props.onSwitchMethod('bank')}>
              Use bank transfer instead · no fee
            </button>
          </div>
        )}
        {!error && Number.isFinite(method.remainingLimit) && (
          <p className="muted">You can add up to {formatUSD(method.remainingLimit)} today</p>
        )}
      </div>

      <div className="chips" role="group" aria-label="Quick amounts">
        {QUICK.map((n) => (
          <button
            key={n}
            type="button"
            className={`chip${amount === n ? ' is-active' : ''}`}
            onClick={() => props.onChange(String(n))}
          >
            {formatUSD(n).replace('.00', '')}
          </button>
        ))}
      </div>

      <div className={`breakdown${ready ? '' : ' is-idle'}`} aria-label="Cost breakdown">
        <Row label="Added to Money Account" value={formatUSD(q.amount)} />
        <Row label="Fee" value={feeLabel(method, q)} />
        <Row label="You'll be charged" value={formatUSD(q.total)} strong />
        <Row label="Available" value={arrivalLabel(q)} />
      </div>
    </Screen>
  )
}

/* ───────────────────────── Review ───────────────────────── */

export function Review(props: {
  method: FundingMethod
  q: Quote
  onBack: () => void
  onConfirm: () => void
}) {
  const { method, q } = props
  const steps =
    method.id === 'bank'
      ? [
          'We request the transfer from your bank today',
          `Your bank sends it (shows as "MONEY ACCT FUNDING")`,
          `Available to use and start earning ${arrivalPhrase(q)}`,
        ]
      : ['We charge your card', 'Money lands in your account instantly', 'It starts earning right away']

  return (
    <Screen
      title="Review"
      onBack={props.onBack}
      step="Add money"
      footer={
        <>
          <button className="btn btn-primary btn-block" onClick={props.onConfirm}>
            Add {formatUSD(q.amount)}
          </button>
          <p className="fineprint center">
            {method.id === 'bank'
              ? 'You can cancel until your bank starts processing it.'
              : 'Card top-ups are final once approved.'}
          </p>
        </>
      }
    >
      <p className="review-amount">{formatUSD(q.amount)}</p>
      <div className="breakdown">
        <Row label="From" value={`${method.label} · ${method.detail}`} />
        <Row label="To" value="Money Account" />
        <Row label="Fee" value={feeLabel(method, q)} />
        <Row label="Total charged" value={formatUSD(q.total)} strong />
        <Row label="Available" value={arrivalLabel(q)} />
      </div>

      <h2 className="section-title">What happens next</h2>
      <ol className="next-steps">
        {steps.map((s, i) => (
          <li key={s}>
            <span className="next-num" aria-hidden="true">
              {i + 1}
            </span>
            {s}
          </li>
        ))}
      </ol>
    </Screen>
  )
}

/* ───────────────────────── Status ───────────────────────── */

export type CardOutcome = 'approved' | 'declined'

type Phase = 0 | 1 | 2 // submitted, processing, settled
export type StatusResult = 'complete' | 'pending' | 'failed'

export function Status(props: {
  method: FundingMethod
  q: Quote
  outcome: CardOutcome
  onFinish: (result: StatusResult) => void
  onRetryWithBank: () => void
  onRetry: () => void
}) {
  const { method, q } = props
  const [phase, setPhase] = useState<Phase>(0)
  const failed = method.id === 'card' && props.outcome === 'declined' && phase === 2
  const isBank = method.id === 'bank'

  // Simulated network: short, deliberate steps so the user sees progress, not a spinner.
  useEffect(() => {
    const t1 = setTimeout(() => setPhase(1), 700)
    const t2 = setTimeout(() => setPhase(2), 2000)
    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
    }
  }, [])

  const labels = isBank
    ? ['Transfer submitted', 'Requested from your bank', `Available ${arrivalPhrase(q)}`]
    : ['Payment submitted', 'Authorizing with your card', 'Added to your Money Account']

  const done = phase === 2
  const title = failed
    ? 'Your card was declined'
    : !done
      ? 'Adding money…'
      : isBank
        ? 'Transfer on its way'
        : `${formatUSD(q.amount)} added`

  return (
    <Screen
      title={title}
      footer={
        done &&
        (failed ? (
          <>
            <button className="btn btn-primary btn-block" onClick={props.onRetryWithBank}>
              Use bank transfer instead
            </button>
            <button className="btn btn-secondary btn-block" onClick={props.onRetry}>
              Try card again
            </button>
            <button className="btn btn-link btn-block" onClick={() => props.onFinish('failed')}>
              Back to home
            </button>
          </>
        ) : (
          <button className="btn btn-primary btn-block" onClick={() => props.onFinish(isBank ? 'pending' : 'complete')}>
            Done
          </button>
        ))
      }
    >
      <div aria-live="polite" className="status">
        {failed ? (
          <div className="notice notice-error">
            <p>
              <strong>No money was taken.</strong> Your bank declined this top-up of {formatUSD(q.total)}.
            </p>
            <p className="muted">
              This often happens the first time a card is used for a new kind of purchase. A bank transfer
              has no fee and isn't affected by card blocks.
            </p>
          </div>
        ) : (
          done &&
          (isBank ? (
            <p className="status-lead">
              {formatUSD(q.amount)} will be available on <strong>{q.arrival && formatDay(q.arrival)}</strong>. We'll
              notify you when it lands. You'll see it as pending on your home screen until then.
            </p>
          ) : (
            <p className="status-lead">It's ready to use and already earning {(APY * 100).toFixed(1)}% APY.</p>
          ))
        )}

        <ol className="timeline">
          {labels.map((label, i) => {
            const state =
              failed && i === 2
                ? 'failed'
                : i < phase || (i === phase && done && !isBank)
                  ? 'done'
                  : i === phase
                    ? 'current'
                    : 'todo'
            // For bank transfers, the last step stays "upcoming" — it really is days away.
            const shown = isBank && i === 2 && done ? 'upcoming' : state
            return (
              <li key={label} className={`tl-step is-${shown}`}>
                <span className="tl-dot" aria-hidden="true">
                  {shown === 'done' && <Check />}
                  {shown === 'failed' && <Cross />}
                </span>
                <span>
                  {failed && i === 2 ? 'Declined by your bank' : label}
                  <span className="sr-only">
                    {' '}
                    ({shown === 'done' ? 'complete' : shown === 'current' ? 'in progress' : shown})
                  </span>
                </span>
              </li>
            )
          })}
        </ol>
      </div>
    </Screen>
  )
}

/* ───────────────────────── Deposit from wallet ───────────────────────── */

const NETWORKS = ['Ethereum', 'Linea', 'Base'] as const
const ADDRESS = '0x8F3a 52c1 9bE0 7d44 A1c6 0f2E 93B5 d71C 4e08 6a9F'

export function Deposit(props: { onBack: () => void }) {
  const [network, setNetwork] = useState<(typeof NETWORKS)[number] | null>(null)
  const [copied, setCopied] = useState(false)

  return (
    <Screen title="Receive USDC" onBack={props.onBack} step="Add money">
      <h2 className="section-title first">1. Choose the network you're sending from</h2>
      <div className="chips" role="radiogroup" aria-label="Network">
        {NETWORKS.map((n) => (
          <button
            key={n}
            role="radio"
            aria-checked={network === n}
            className={`chip${network === n ? ' is-active' : ''}`}
            onClick={() => {
              setNetwork(n)
              setCopied(false)
            }}
          >
            {n}
          </button>
        ))}
      </div>

      {network ? (
        <>
          <h2 className="section-title">2. Send USDC on {network} to this address</h2>
          <div className="address">
            <code>{ADDRESS}</code>
            <button
              className="btn btn-secondary"
              onClick={() => {
                navigator.clipboard?.writeText(ADDRESS.replace(/ /g, ''))
                setCopied(true)
              }}
            >
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
          <div className="notice notice-warn" role="note">
            <p>
              <strong>Only send USDC on {network}.</strong> Other tokens or networks can't be recovered.
            </p>
          </div>
          <div className="breakdown">
            <Row label="Fee" value="Network fee, paid by sender" />
            <Row label="Available" value="~2 min after confirmation" />
            <Row label="Converts to" value="Dollars in your Money Account, 1:1" />
          </div>
        </>
      ) : (
        <p className="muted">
          We show the address only after you pick a network, so you can't copy it for the wrong one.
        </p>
      )}
    </Screen>
  )
}
