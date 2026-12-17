import { useState } from 'react'

/** On opening, the logo zooms out into the middle of the screen, then the splash fades away (styles.css: splash-logo, splash-out). Gone once faded; never shown when the phone asks for less motion. */
export function Splash() {
  const [shown, setShown] = useState(true)
  if (!shown) return null
  return (
    <div
      className="fixed inset-0 z-4 grid place-items-center bg-background animate-splash-out motion-reduce:hidden"
      aria-hidden="true"
      // The logo's own animation ends earlier and bubbles up here: only the splash's fade counts.
      onAnimationEnd={(e) => e.target === e.currentTarget && setShown(false)}
    >
      <img className="animate-splash-logo" src="/logo.png" alt="" width={160} height={160} />
    </div>
  )
}
