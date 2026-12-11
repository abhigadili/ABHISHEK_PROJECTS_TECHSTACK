/**
 * Partner and service marks, drawn as inline SVG so they stay crisp, themeable
 * and dependency-free. Illustrative for this demo - not supplied brand assets.
 */
type P = { className?: string };

/** Real Xfinity wordmark, fetched from assets.comcast.com/assets/dotcom/icons/xfinity-logo-new.svg */
export const XfinityMark = ({ className = '' }: P) => (
  <svg viewBox="0 0 379.76 119.89" className={className} role="img" aria-label="Xfinity" fill="currentColor">
    <path d="M68.6 32.67H57.42c-4.46 0-7.6 1.53-10.17 4.95L35.22 53.79 23.56 37.62c-2.57-3.43-5.7-4.95-10.17-4.95H2.22L26.2 65.18.74 99.56l-.74 1h10.65c4.46 0 7.6-1.53 10.17-4.95l14.39-19.05 27.66 38.38c2.4 3.39 5.63 4.97 10.18 4.97h11.43L44.37 65.19l24.25-32.51ZM371.4 32.67c-5.06 0-8.39 1.65-10.22 5.03l-18.61 34.58-16.07-34.55c-1.64-3.4-4.98-5.06-10.23-5.06h-8.04l25.89 54.96-17.67 32.26h8.37c5.17 0 8.79-1.78 10.74-5.29l43.72-81.01.49-.92h-8.36ZM126.97 100.56h14.7V32.67h-14.7v67.89z" />
    <path d="M112.04 0C98.85 0 85.55 8.68 85.55 28.06v4.61h-6.76l-9.37 13.27h16.13v54.62h14.71V45.94h17.25V32.67h-17.25v-4.34c0-13.12 8.98-14.53 12.84-14.53 1.51 0 3.03.22 4.39.63l.64.19 3.01-13.06-.5-.2c-1.6-.62-4.39-1.35-8.59-1.35ZM191.32 31.23c-7.7 0-14.7 2.49-20.28 7.21v-5.77h-14.71v67.89h14.71V54.4c4.31-5.96 10.19-9.11 17.02-9.11 10.23 0 16.1 6.63 16.1 18.19v30.06c0 4.14 2.84 7.03 6.9 7.03h7.81V61.14c0-17.6-11.32-29.89-27.54-29.89ZM232.68 100.56h14.71V32.67h-14.71v67.89zM304.09 87.3l-.56.13c-1.8.42-3.88.64-6 .64-3.5 0-11.66-1.17-11.66-12.05V45.94h19.16l-5.99-13.13-.07-.14h-13.11V5.55l-14.71 6.43v20.69h-14.24v13.27h14.24v30.34c0 15.7 9.75 25.45 25.45 25.45 3.67 0 7.03-.45 9.99-1.34l2.98-1.01-5.41-11.9-.09-.18Z" />
  </svg>
);

export const NetflixMark = ({ className = '' }: P) => (
  <svg viewBox="0 0 112 30" className={className} role="img" aria-label="Netflix">
    <text x="0" y="23" fontFamily="XSans, Impact, sans-serif" fontWeight="700" fontSize="24" fill="#E50914" letterSpacing="-0.6">NETFLIX</text>
  </svg>
);

export const PeacockMark = ({ className = '' }: P) => (
  <svg viewBox="0 0 34 34" className={className} role="img" aria-label="Peacock">
    <circle cx="17" cy="17" r="16" fill="#fff" stroke="#ececf2" />
    {[
      { r: -60, c: '#FCCC14' }, { r: -36, c: '#FF7112' }, { r: -12, c: '#EF1541' },
      { r: 12,  c: '#6E55DC' }, { r: 36,  c: '#069DE0' }, { r: 60,  c: '#05AC3F' },
    ].map((f, i) => (
      <path key={i} transform={`rotate(${f.r} 17 22)`} fill={f.c}
        d="M17 22 C13 18 12.4 11.5 17 5 C21.6 11.5 21 18 17 22 Z" />
    ))}
    <circle cx="17" cy="22.5" r="3.4" fill="#141417" />
  </svg>
);

export const XboxMark = ({ className = '' }: P) => (
  <svg viewBox="0 0 34 34" className={className} role="img" aria-label="Xbox Game Pass">
    <circle cx="17" cy="17" r="16" fill="#107C10" />
    <path fill="#fff" d="M17 8.4c2.2-1.4 4.6-2 5.6-1.6-1.5 1.1-3.4 3-5.6 5.3-2.2-2.3-4.1-4.2-5.6-5.3 1-.4 3.4.2 5.6 1.6Zm-7.6.3c1.4.4 3.9 2.4 6.2 4.9-2.9 3.3-5.7 7.4-6.9 10.3A11.6 11.6 0 0 1 9.4 8.7Zm15.2 0a11.6 11.6 0 0 1 .7 15.2c-1.2-2.9-4-7-6.9-10.3 2.3-2.5 4.8-4.5 6.2-4.9ZM17 15.6c3 3.4 6 8 6.9 10.5a11.6 11.6 0 0 1-13.8 0c.9-2.5 3.9-7.1 6.9-10.5Z" />
  </svg>
);

export const FandangoMark = ({ className = '' }: P) => (
  <svg viewBox="0 0 34 34" className={className} role="img" aria-label="Fandango">
    <rect width="34" height="34" rx="8" fill="#FF7112" />
    <path fill="#fff" d="M12 9h11v3.4h-7.3v3.3h6.6V19h-6.6v6H12V9Z" />
  </svg>
);

export const ShieldMark = ({ className = '' }: P) => (
  <svg viewBox="0 0 34 34" className={className} role="img" aria-label="Xfinity Shield">
    <rect width="34" height="34" rx="8" fill="#5a23b9" />
    <path fill="#fff" d="M17 7.5 25 11v6.1c0 4.7-3.3 8.3-8 9.4-4.7-1.1-8-4.7-8-9.4V11l8-3.5Zm-1.2 12.9 5.4-5.4-1.7-1.7-3.7 3.7-1.8-1.8-1.7 1.7 3.5 3.5Z" />
  </svg>
);

export const WifiMark = ({ className = '' }: P) => (
  <svg viewBox="0 0 34 34" className={className} role="img" aria-label="Xfinity Internet">
    <rect width="34" height="34" rx="8" fill="#1f69ff" />
    <g fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round">
      <path d="M9.5 15.5a11 11 0 0 1 15 0" />
      <path d="M12.5 19a6.8 6.8 0 0 1 9 0" />
    </g>
    <circle cx="17" cy="23.5" r="2.1" fill="#fff" />
  </svg>
);

export const MobileMark = ({ className = '' }: P) => (
  <svg viewBox="0 0 34 34" className={className} role="img" aria-label="Xfinity Mobile">
    <rect width="34" height="34" rx="8" fill="#008558" />
    <rect x="12" y="7.5" width="10" height="19" rx="2.6" fill="none" stroke="#fff" strokeWidth="2" />
    <circle cx="17" cy="23" r="1.2" fill="#fff" />
  </svg>
);

export const TvMark = ({ className = '' }: P) => (
  <svg viewBox="0 0 34 34" className={className} role="img" aria-label="Xfinity TV">
    <rect width="34" height="34" rx="8" fill="#232328" />
    <rect x="7.5" y="10" width="19" height="12.5" rx="2" fill="none" stroke="#fff" strokeWidth="2" />
    <path d="M13 26h8" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

export const VoiceMark = ({ className = '' }: P) => (
  <svg viewBox="0 0 34 34" className={className} role="img" aria-label="Xfinity Voice">
    <rect width="34" height="34" rx="8" fill="#484851" />
    <path fill="#fff" d="M12.4 9.2c.7-.3 1.5 0 1.9.6l1.5 2.5c.4.6.2 1.4-.3 1.9l-1.2 1a11 11 0 0 0 4.5 4.5l1-1.2c.5-.5 1.3-.7 1.9-.3l2.5 1.5c.6.4.9 1.2.6 1.9l-.8 1.9c-.3.7-1 1.1-1.8 1A15.4 15.4 0 0 1 9.5 12c-.1-.8.3-1.5 1-1.8l1.9-.9Z" />
  </svg>
);

export const ParksMark = ({ className = '' }: P) => (
  <svg viewBox="0 0 34 34" className={className} role="img" aria-label="Universal Parks">
    <rect width="34" height="34" rx="8" fill="#0e7c66" />
    <rect x="7" y="12" width="20" height="10" rx="2.4" fill="none" stroke="#fff" strokeWidth="2" />
    <path d="M17 12v2.4M17 19.6V22" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
    <path fill="#fff" d="m17 15.6.7 1.5 1.6.2-1.2 1.1.3 1.6-1.4-.8-1.4.8.3-1.6-1.2-1.1 1.6-.2.7-1.5Z" />
  </svg>
);

export const AccessoryMark = ({ className = '' }: P) => (
  <svg viewBox="0 0 34 34" className={className} role="img" aria-label="Mobile Accessories">
    <rect width="34" height="34" rx="8" fill="#e17a1f" />
    <rect x="13" y="7" width="8" height="20" rx="3" fill="none" stroke="#fff" strokeWidth="2" />
    <path d="M15 12.2h4M15 16h4" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

export const WatchMark = ({ className = '' }: P) => (
  <svg viewBox="0 0 34 34" className={className} role="img" aria-label="Smartwatch">
    <rect width="34" height="34" rx="8" fill="#232328" />
    <path d="M14 7.5h6M14 26.5h6" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
    <circle cx="17" cy="17" r="6.4" fill="none" stroke="#fff" strokeWidth="2" />
    <path d="M17 13.4V17l2.8 1.7" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const VipMark = ({ className = '' }: P) => (
  <svg viewBox="0 0 34 34" className={className} role="img" aria-label="VIP Experiences">
    <rect width="34" height="34" rx="8" fill="#5a23b9" />
    <path fill="#fff" d="m9 14.5 3.4 2.5L17 11l4.6 6 3.4-2.5-1.7 8.5H10.7L9 14.5Z" />
  </svg>
);

/** Resolve a mark by benefit id or product code. */
export const MARKS: Record<string, (p: P) => JSX.Element> = {
  'BNF-ENT-30': NetflixMark,
  'BNF-PEACOCK': PeacockMark,
  'BNF-GAMING': XboxMark,
  'BNF-MOVIES': FandangoMark,
  'BNF-SHIELD': ShieldMark,
  'BNF-SPEED': WifiMark,
  'BNF-MOBILE-WELCOME': MobileMark,
  INTERNET: WifiMark, MOBILE: MobileMark, TV: TvMark,
  VOICE: VoiceMark, SHIELD: ShieldMark, PEACOCK: PeacockMark,
  // perk ids (perks.ts) - shared by the Perks & Benefits cards and Shop items
  'mobile-line': MobileMark, parks: ParksMark, accessories: AccessoryMark,
  smartwatch: WatchMark, peacock: PeacockMark, vip: VipMark,
};
