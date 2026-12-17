import type { ReactNode } from 'react'
import type { Screen } from './App'
import type { Flatmate } from './backend/Backend'

type Props = { me: Flatmate; onOpen: (screen: Screen) => void; logoutButton: ReactNode }

/** Big yellow tile to Tricount or Listes; shrinks by 10% while pressed, like the bottom bar's buttons. */
const tile =
  'h-35 flex-1 rounded-card bg-highlight p-0 text-30 text-card shadow-md transition-[background-color,scale] hover:bg-highlight/80 active:scale-95 active:bg-highlight/60'

/** The screen the app opens on, without header or bottom bar: the logo and the Flatmate's name, then Tricount and Listes. */
export function HomeScreen({ me, onOpen, logoutButton }: Props) {
  // #root's padding (16px top, 120px bottom) taken off the screen's height, so the content sits in the middle.
  return (
    <main className="relative flex min-h-[calc(100dvh-136px)] flex-col items-center justify-center">
      {logoutButton}
      <img src="/logo.png" alt="" width={100} height={100} />
      <h1 className="m-0 mt-2 font-display text-38 font-normal leading-none">{me.name.toUpperCase()}</h1>
      <div className="mt-15 flex w-full gap-6.5">
        <button className={tile} onClick={() => onOpen('expenses')}>
          Tricount
        </button>
        <button className={tile} onClick={() => onOpen('lists')}>
          Listes
        </button>
      </div>
    </main>
  )
}
