import { useEffect, useRef, type ReactNode } from 'react'

/** A screen with a back button and a heading that receives focus on mount,
 *  so screen-reader and keyboard users land at the top of each step. */
export function Screen(props: {
  title: string
  onBack?: () => void
  step?: string
  children: ReactNode
  footer?: ReactNode
}) {
  const h1 = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    h1.current?.focus()
  }, [props.title])

  return (
    <section className="screen">
      <header className="screen-header">
        {props.onBack ? (
          <button className="icon-btn" onClick={props.onBack} aria-label="Back">
            <Chevron />
          </button>
        ) : (
          <span className="icon-btn-spacer" />
        )}
        {props.step && <span className="step">{props.step}</span>}
        <span className="icon-btn-spacer" />
      </header>
      <h1 ref={h1} tabIndex={-1} className="screen-title">
        {props.title}
      </h1>
      <div className="screen-body">{props.children}</div>
      {props.footer && <div className="screen-footer">{props.footer}</div>}
    </section>
  )
}

export function Row(props: { label: string; value: ReactNode; strong?: boolean; hint?: string }) {
  return (
    <div className={`row${props.strong ? ' row-strong' : ''}`}>
      <span className="row-label">
        {props.label}
        {props.hint && <span className="row-hint">{props.hint}</span>}
      </span>
      <span className="row-value">{props.value}</span>
    </div>
  )
}

export const Chevron = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
    <path d="M12.5 4.5 7 10l5.5 5.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

export const Arrow = () => (
  <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true">
    <path d="M7.5 4.5 13 10l-5.5 5.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

export const Check = () => (
  <svg width="14" height="14" viewBox="0 0 20 20" aria-hidden="true">
    <path d="m4.5 10.5 3.5 3.5 7.5-8" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

export const Cross = () => (
  <svg width="14" height="14" viewBox="0 0 20 20" aria-hidden="true">
    <path d="m6 6 8 8M14 6l-8 8" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
  </svg>
)

export function MethodIcon({ id }: { id: 'bank' | 'card' | 'wallet' }) {
  const paths = {
    bank: <path d="M3 8.5 10 4l7 4.5M4.5 9v6m3.7-6v6m3.6-6v6m3.7-6v6M3 16.5h14" />,
    card: (
      <>
        <rect x="2.5" y="5" width="15" height="10.5" rx="2" />
        <path d="M2.5 8.5h15M5.5 12.5h3" />
      </>
    ),
    wallet: (
      <>
        <path d="M15.5 6.5V5a1.5 1.5 0 0 0-1.5-1.5H4.5A2 2 0 0 0 2.5 5.5v9a2 2 0 0 0 2 2h11a1.5 1.5 0 0 0 1.5-1.5v-7a1.5 1.5 0 0 0-1.5-1.5H4.5" />
        <circle cx="13.5" cy="11.5" r="1" />
      </>
    ),
  }
  return (
    <span className={`method-icon method-icon-${id}`} aria-hidden="true">
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        {paths[id]}
      </svg>
    </span>
  )
}
