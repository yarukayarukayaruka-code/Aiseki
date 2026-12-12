const P = { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, 'aria-hidden': true } as const

export const IDash = () => <svg {...P}><rect x="3" y="3" width="7" height="9" /><rect x="14" y="3" width="7" height="5" /><rect x="14" y="12" width="7" height="9" /><rect x="3" y="16" width="7" height="5" /></svg>
export const ILog = () => <svg {...P}><path d="M4 6h16M4 12h16M4 18h10" /></svg>
export const IPlus = () => <svg {...P} width={22} height={22} strokeWidth={2.5}><path d="M12 5v14M5 12h14" /></svg>
export const IGlobe = () => <svg {...P}><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18" /></svg>
export const ILive = () => <svg {...P}><circle cx="12" cy="12" r="3" /><path d="M5 5a10 10 0 0 0 0 14M19 5a10 10 0 0 1 0 14" /></svg>
export const IUser = () => <svg {...P}><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 4-6 8-6s8 2 8 6" /></svg>
export const IBack = () => <svg {...P}><path d="M15 5l-7 7 7 7" /></svg>
export const IEdit = () => <svg {...P}><path d="M4 20h4L19 9l-4-4L4 16z" /></svg>
export const ITarget = () => <svg {...P}><circle cx="12" cy="12" r="4" /><path d="M12 2v4M12 18v4M2 12h4M18 12h4" /></svg>
export const ILemon = ({ size = 44 }: { size?: number }) => (
  <svg {...P} width={size} height={size} strokeWidth={1.6}><path d="M6 3h12l-1.5 18h-9z" /><path d="M6.5 9h11" /><circle cx="15" cy="6" r="2.2" /></svg>
)
export const IChevron = () => <svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} aria-hidden><path d="M9 5l7 7-7 7" /></svg>
export const IGear = () => <svg {...P}><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" /></svg>
export const ICheers = ({ size = 28 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} aria-hidden>
    <path d="M4 6l4.5-1.2 1 5.2a2.6 2.6 0 0 1-5 1.3z" /><path d="M6.8 12.3L8 17m-2 .6l4-1.1" />
    <path d="M20 6l-4.5-1.2-1 5.2a2.6 2.6 0 0 0 5 1.3z" /><path d="M17.2 12.3L16 17m2 .6l-4-1.1" /><path d="M12 2v2M9.5 2.6l.7 1.4M14.5 2.6l-.7 1.4" />
  </svg>
)
