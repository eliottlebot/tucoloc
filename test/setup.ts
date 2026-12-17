import '@testing-library/jest-dom/vitest'

// jsdom has no AnimationEvent: without it React listens for webkitAnimationEnd, and a test's animationEnd would go unheard (the splash leaves on it).
if (!('AnimationEvent' in window)) Object.assign(window, { AnimationEvent: class extends Event {} })
