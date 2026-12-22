const shapes = {
  search: <><circle cx="22" cy="22" r="12" /><path d="M31 31l8 8" /></>,
  check: <path d="M24 7l15 5v11c0 10-7 16-15 19C16 39 9 33 9 23V12z" />,
  calc: <rect x="11" y="8" width="26" height="33" rx="8" />,
  track: <><rect x="11" y="11" width="26" height="31" rx="7" /><path d="M19 11V7h10v4" /></>,
  help: <path d="M10 12h28a3 3 0 013 3v17a3 3 0 01-3 3H22l-9 7v-7h-3a3 3 0 01-3-3V15a3 3 0 013-3z" />,
  settings: <path d="M24 7l6 4 8 1 1 8 4 6-6 6-2 8-8-1-7 3-5-6-7-4 2-8-1-8 8-3z" />,
  guide: <path d="M7 11c7-3 13-2 17 2 4-4 10-5 17-2v27c-7-3-13-2-17 2-4-4-10-5-17-2z" />,
  saved: <path d="M13 8h22a2 2 0 012 2v31l-13-8-13 8V10a2 2 0 012-2z" />,
  compare: <><rect x="6" y="11" width="17" height="28" rx="6" /><rect x="25" y="11" width="17" height="28" rx="6" /></>,
}

const tints = {
  search: 'var(--color-butter)', check: 'var(--color-rose-soft)', calc: 'var(--color-lilac)',
  track: 'var(--color-sky)', help: 'var(--color-butter)', settings: 'var(--color-lilac)',
  guide: 'var(--color-rose-soft)', saved: 'var(--color-sky)', compare: 'var(--color-butter)',
}

export default function Icon({ name, size = 56 }) {
  // The compare icon has two shapes, so its face sits on the left one
  const x = name === 'compare' ? 14.5 : name === 'search' ? 22 : 24
  const y = name === 'search' ? 21 : 24
  return (
    <svg width={size} height={size} viewBox="-6 -6 60 60" aria-hidden="true" className="shrink-0">
      <path d="M25-5c15 0 28 9 28 26S43 54 24 53-5 43-5 26 9-5 25-5z" fill={tints[name]} />
      <g fill="var(--color-paper)" stroke="var(--color-forest)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        {shapes[name]}
      </g>
      <g fill="none" stroke="var(--color-ink)" strokeWidth="1.8" strokeLinecap="round">
        <path d={`M${x - 6} ${y}q2-3 4 0M${x + 2} ${y}q2-3 4 0M${x - 2} ${y + 4}q2 2.5 4 0`} />
      </g>
      <g fill="var(--color-rose-line)">
        <circle cx={x - 7} cy={y + 4} r="2" />
        <circle cx={x + 7} cy={y + 4} r="2" />
      </g>
    </svg>
  )
}

export function Fields() {
  return (
    <svg viewBox="0 0 320 90" aria-hidden="true" className="w-full rounded-3xl">
      <rect width="320" height="90" fill="var(--color-sky)" />
      <circle cx="262" cy="28" r="15" fill="var(--color-butter)" />
      <path d="M0 52Q80 28 170 50T320 44V90H0z" fill="#c5d6bd" />
      <path d="M0 68L110 50l60 40H0z" fill="#e8d9a8" />
      <path d="M110 50l120 8-60 32z" fill="#a9c4ae" />
      <path d="M230 58l90-6v38H170z" fill="#e9c6b2" />
      <path d="M62 50V38l12-10 12 10v12z" fill="var(--color-paper)" />
      <path d="M59 39l15-13 15 13" fill="none" stroke="var(--color-rose-deep)" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}