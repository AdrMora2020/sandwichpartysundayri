// Lucide icon paths (ISC license), inlined so the site stays dependency-light.
const base = {
  viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
  strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
}
const Icon = ({ size = 20, children, ...rest }) => (
  <svg width={size} height={size} {...base} {...rest}>{children}</svg>
)

export const MailIcon = (p) => (
  <Icon {...p}><rect width="20" height="16" x="2" y="4" rx="2" /><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" /></Icon>
)
export const PhoneIcon = (p) => (
  <Icon {...p}><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" /></Icon>
)
export const MessageIcon = (p) => (
  <Icon {...p}><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></Icon>
)
export const InstagramIcon = (p) => (
  <Icon {...p}><rect width="20" height="20" x="2" y="2" rx="5" ry="5" /><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /><line x1="17.5" x2="17.51" y1="6.5" y2="6.5" /></Icon>
)
export const CopyIcon = (p) => (
  <Icon {...p}><rect width="14" height="14" x="8" y="8" rx="2" ry="2" /><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" /></Icon>
)
export const CheckIcon = (p) => (<Icon {...p}><path d="M20 6 9 17l-5-5" /></Icon>)
export const XIcon = (p) => (<Icon {...p}><path d="M18 6 6 18" /><path d="m6 6 12 12" /></Icon>)
export const ArrowUpIcon = (p) => (<Icon {...p}><path d="m5 12 7-7 7 7" /><path d="M12 19V5" /></Icon>)
export const ExternalIcon = (p) => (
  <Icon {...p}><path d="M15 3h6v6" /><path d="M10 14 21 3" /><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" /></Icon>
)
// Solid, perfectly symmetric heart (Lucide "heart" geometry, filled).
export const HeartIcon = ({ size = 22, ...rest }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...rest}>
    <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
  </svg>
)
export const MenuIcon = (p) => (<Icon {...p}><path d="M4 6h16M4 12h16M4 18h16" /></Icon>)
export const ChevronDownIcon = (p) => (<Icon {...p}><path d="m6 9 6 6 6-6" /></Icon>)
export const PlayIcon = (p) => (<Icon {...p}><path d="M7 4.500v15l12.500-7.500z" fill="currentColor" /></Icon>)
export const PauseIcon = (p) => (<Icon {...p} strokeWidth={4}><path d="M8 5.500v13M16 5.500v13" /></Icon>)
export const ArrowRightIcon = (p) => (<Icon {...p}><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></Icon>)
export const AlertIcon = (p) => (<Icon {...p}><circle cx="12" cy="12" r="10" /><path d="M12 8v4" /><path d="M12 16h.01" /></Icon>)
export const PinIcon = (p) => (<Icon {...p}><path d="M20 10c0 5-5.5 10.2-7.4 11.8a1 1 0 0 1-1.2 0C9.500 20.200 4 15 4 10a8 8 0 0 1 16 0" /><circle cx="12" cy="10" r="3" /></Icon>)
export const ClockIcon = (p) => (<Icon {...p}><circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" /></Icon>)

// The four steps, drawn for this site at Lucide's weight.
export const STEP_ICONS = {
  sandwich: (p) => (<Icon {...p}><path d="M3 10.500C3 7 7 4.500 12 4.500S21 7 21 10.500c0 .8-.6 1.300-1.300 1.300H4.300C3.600 11.800 3 11.300 3 10.500Z" /><path d="M3.500 15.200c1.400 0 1.400-1.200 2.800-1.200s1.400 1.200 2.850 1.200S10.600 14 12 14s1.400 1.200 2.850 1.200S16.300 14 17.700 14s1.400 1.200 2.800 1.200" /><path d="M4 18h16v.5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2Z" /></Icon>),
  talk: (p) => (<Icon {...p}><path d="M14 9a2 2 0 0 1-2 2H6l-4 4V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2Z" /><path d="M18 9h2a2 2 0 0 1 2 2v11l-4-4h-6a2 2 0 0 1-2-2v-1" /></Icon>),
  hands: (p) => (<Icon {...p}><path d="M11 14h2a2 2 0 1 0 0-4h-3c-.6 0-1.100.2-1.400.6L3 16" /><path d="m7 20 1.600-1.400c.3-.4.8-.6 1.400-.6h4c1.100 0 2.100-.4 2.800-1.200l4.600-4.400a2 2 0 0 0-2.750-2.910l-4.200 3.900" /><path d="m2 15 6 6" /><path d="M19.500 8.500c.7-.7 1.500-1.600 1.500-2.700A2.730 2.730 0 0 0 16 4a2.780 2.780 0 0 0-5 1.800c0 1.200.8 2 1.500 2.800L16 12Z" /></Icon>),
  book: (p) => (<Icon {...p}><path d="M12 7v14" /><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z" /></Icon>),
}
