import { useState } from 'react'

const FLAKES = 25

/** Snowflakes falling behind every screen, drawn at random once: where, how big, how fast. Hidden when the phone asks for less motion. */
export function Snow() {
  const [flakes] = useState(() =>
    Array.from({ length: FLAKES }, () => {
      const seconds = 8 + Math.random() * 10
      return {
        left: `${Math.random() * 100}%`,
        size: 12 + Math.random() * 16,
        opacity: 0.5 + Math.random() * 0.5,
        animationDuration: `${seconds}s`,
        // Started already partway down, so the screen is snowy from the first frame.
        animationDelay: `${-Math.random() * seconds}s`,
      }
    }),
  )
  return (
    <div className="pointer-events-none fixed inset-0 -z-1 overflow-hidden motion-reduce:hidden" aria-hidden="true">
      {flakes.map(({ left, size, opacity, animationDuration, animationDelay }, i) => (
        <img
          key={i}
          className="absolute top-0 animate-snowfall"
          src="/floco.png"
          alt=""
          width={size}
          height={size}
          style={{ left, opacity, animationDuration, animationDelay }}
        />
      ))}
    </div>
  )
}
