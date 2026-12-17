import { fireEvent, screen } from '@testing-library/react'
import { ELIOTT, renderApp } from './render'

const splash = () => document.querySelector('.animate-splash-out')

test('the app opens on a splash with the logo, gone once it has faded out', async () => {
  renderApp({ loggedInAs: ELIOTT.id })
  await screen.findByRole('heading', { name: 'ELIOTT' })
  expect(splash()?.querySelector('img[src="/logo.png"]')).toBeInTheDocument()

  // The logo's zoom ending first does not end the splash.
  fireEvent.animationEnd(splash()!.querySelector('img')!)
  expect(splash()).toBeInTheDocument()

  fireEvent.animationEnd(splash()!)
  expect(splash()).not.toBeInTheDocument()
})
