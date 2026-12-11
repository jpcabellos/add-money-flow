// Domain model for the "Add money" flow.
// Everything money-related lives here so screens never do their own math.

export type MethodId = 'bank' | 'card' | 'wallet'

export interface FundingMethod {
  id: MethodId
  label: string
  detail: string
  /** Fee as a fraction of the amount (0.015 = 1.5%). */
  feeRate: number
  /** Flat fee in USD added after the percentage. */
  feeFlat: number
  /** Business days until funds are available. 0 = instant. */
  settleDays: number
  min: number
  /** Remaining limit for today, in USD. */
  remainingLimit: number
  dailyLimit: number
}

export const METHODS: Record<MethodId, FundingMethod> = {
  bank: {
    id: 'bank',
    label: 'Bank transfer',
    detail: 'Checking ••4821',
    feeRate: 0,
    feeFlat: 0,
    settleDays: 2,
    min: 10,
    remainingLimit: 10000,
    dailyLimit: 10000,
  },
  card: {
    id: 'card',
    label: 'Debit card',
    detail: 'Visa ••1192',
    feeRate: 0.015,
    feeFlat: 0,
    settleDays: 0,
    min: 10,
    remainingLimit: 1750,
    dailyLimit: 2500,
  },
  wallet: {
    id: 'wallet',
    label: 'From another wallet',
    detail: 'Send USDC from an exchange or wallet',
    feeRate: 0,
    feeFlat: 0,
    settleDays: 0,
    min: 1,
    remainingLimit: Infinity,
    dailyLimit: Infinity,
  },
}

export interface Quote {
  amount: number
  fee: number
  total: number
  arrival: Date | null // null = instant
}

const round2 = (n: number) => Math.round(n * 100) / 100

export function quote(method: FundingMethod, amount: number, now = new Date()): Quote {
  const fee = amount > 0 ? round2(amount * method.feeRate + method.feeFlat) : 0
  return {
    amount: round2(amount),
    fee,
    total: round2(amount + fee),
    arrival: method.settleDays === 0 ? null : addBusinessDays(now, method.settleDays),
  }
}

export type AmountError =
  | { kind: 'below-min'; min: number }
  | { kind: 'over-limit'; remaining: number; daily: number }

export function validateAmount(method: FundingMethod, amount: number): AmountError | null {
  if (amount <= 0) return null // empty input is not an error, just not ready
  if (amount < method.min) return { kind: 'below-min', min: method.min }
  if (amount > method.remainingLimit)
    return { kind: 'over-limit', remaining: method.remainingLimit, daily: method.dailyLimit }
  return null
}

export function addBusinessDays(from: Date, days: number): Date {
  const d = new Date(from)
  let added = 0
  while (added < days) {
    d.setDate(d.getDate() + 1)
    const day = d.getDay()
    if (day !== 0 && day !== 6) added++
  }
  return d
}

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })
export const formatUSD = (n: number) => usd.format(n)

export const formatDay = (d: Date) =>
  d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })

/** Mid-sentence form: "by Tue, Dec 15" / "instantly". */
export function arrivalPhrase(q: Quote): string {
  return q.arrival ? `by ${formatDay(q.arrival)}` : 'instantly'
}

export function arrivalLabel(q: Quote): string {
  return q.arrival ? `By ${formatDay(q.arrival)}` : 'Instantly'
}

export function feeLabel(method: FundingMethod, q: Quote): string {
  if (method.id === 'wallet') return 'Network fee paid by sender'
  if (q.fee === 0) return 'Free'
  return `${formatUSD(q.fee)} (${(method.feeRate * 100).toFixed(1)}%)`
}

/** Parse user input like "1,250.5" into a number with max 2 decimals. */
export function parseAmount(raw: string): number {
  const cleaned = raw.replace(/[^0-9.]/g, '')
  const n = Number.parseFloat(cleaned)
  return Number.isFinite(n) ? round2(n) : 0
}

/** Keep the text field sane: digits, one dot, two decimals, no leading zeros. */
export function sanitizeAmountInput(raw: string): string {
  let s = raw.replace(/[^0-9.]/g, '')
  const firstDot = s.indexOf('.')
  if (firstDot !== -1) s = s.slice(0, firstDot + 1) + s.slice(firstDot + 1).replace(/\./g, '')
  const [int, dec] = s.split('.')
  const intClean = int.replace(/^0+(?=\d)/, '').slice(0, 7)
  return dec !== undefined ? `${intClean || '0'}.${dec.slice(0, 2)}` : intClean
}

/** "12500.5" -> "12,500.5" for display; the raw value stays unformatted. */
export function displayAmount(raw: string): string {
  const [int, dec] = raw.split('.')
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  return dec !== undefined ? `${grouped}.${dec}` : grouped
}

export interface Activity {
  id: string
  title: string
  amount: number
  status: 'pending' | 'complete' | 'failed'
  note: string
}

export const APY = 0.041
