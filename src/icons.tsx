import type { ReactNode } from 'react'

/** Icons from the Figma design (Lucide shapes), drawn in the current text color at their mockup size. */
/** stroke: the mockups draw icons with a 4 px stroke. */
function Icon({ size, stroke = 4, children }: { size: number; stroke?: number; children: ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      fill="none"
      stroke="currentColor"
      strokeWidth={stroke}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  )
}

export const ScaleIcon = () => (
  <Icon size={45}>
    <path d="M22.5 5.625V39.375" />
    <path d="M35.625 15L41.25 30C39.6272 31.2171 37.6535 31.875 35.625 31.875C33.5965 31.875 31.6228 31.2171 30 30L35.625 15ZM35.625 15V13.125" />
    <path d="M5.625 13.125H7.5C12.732 13.125 17.8835 11.8371 22.5 9.375C27.1165 11.8371 32.268 13.125 37.5 13.125H39.375" />
    <path d="M9.375 15L15 30C13.3772 31.2171 11.4035 31.875 9.375 31.875C7.34653 31.875 5.37278 31.2171 3.75 30L9.375 15ZM9.375 15V13.125" />
    <path d="M13.125 39.375H31.875" />
  </Icon>
)

export const LogOutIcon = () => (
  <Icon size={24}>
    <path d="M16 17L21 12L16 7" />
    <path d="M21 12H9" />
    <path d="M9 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V5C3 4.46957 3.21071 3.96086 3.58579 3.58579C3.96086 3.21071 4.46957 3 5 3H9" />
  </Icon>
)

const CIRCLE = 'M29.3333 16C29.3333 23.3638 23.3638 29.3333 16 29.3333C8.6362 29.3333 2.66667 23.3638 2.66667 16C2.66667 8.6362 8.6362 2.66667 16 2.66667C23.3638 2.66667 29.3333 8.6362 29.3333 16Z'

const PLUS = (
  <>
    <path d={CIRCLE} />
    <path d="M10.6667 16H21.3333" />
    <path d="M16 10.6667V21.3333" />
  </>
)

export const CirclePlusIcon = () => <Icon size={32}>{PLUS}</Icon>

/** The mockups draw it as the plus, turned a quarter. */
export const CircleXIcon = () => (
  <Icon size={32}>
    <g transform="rotate(45 16 16)">{PLUS}</g>
  </Icon>
)

export const CircleCheckIcon = () => (
  <Icon size={32}>
    <path d={CIRCLE} />
    <path d="M21.3333 12L14 19.3333L10.6667 16" />
  </Icon>
)

export const PencilIcon = () => (
  <Icon size={32}>
    <path d="M28.232 9.08267C28.9369 8.3779 29.333 7.42196 29.3332 6.42514C29.3333 5.42832 28.9374 4.47228 28.2327 3.76733C27.5279 3.06239 26.572 2.66628 25.5751 2.66616C24.5783 2.66603 23.6223 3.0619 22.9173 3.76667L5.12267 21.5653C4.81309 21.874 4.58415 22.254 4.456 22.672L2.69467 28.4747C2.66021 28.59 2.6576 28.7125 2.68713 28.8291C2.71667 28.9458 2.77723 29.0523 2.86239 29.1373C2.94756 29.2224 3.05416 29.2828 3.17088 29.3121C3.2876 29.3414 3.41008 29.3386 3.52533 29.304L9.32933 27.544C9.74689 27.417 10.1269 27.1895 10.436 26.8813L28.232 9.08267Z" />
  </Icon>
)

/** Lucide's scroll-text (24 px grid), drawn at the bottom bar's 45 px with the same 4 px stroke. */
export const ScrollTextIcon = () => (
  <Icon size={45} stroke={4 / 1.875}>
    <g transform="scale(1.875)">
      <path d="M15 12h-5" />
      <path d="M15 8h-5" />
      <path d="M19 17V5a2 2 0 0 0-2-2H4" />
      <path d="M8 21h12a2 2 0 0 0 2-2v-1a1 1 0 0 0-1-1H11a1 1 0 0 0-1 1v1a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v2a1 1 0 0 0 1 1h3" />
    </g>
  </Icon>
)
