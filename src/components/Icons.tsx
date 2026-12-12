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
