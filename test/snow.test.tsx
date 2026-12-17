import { screen } from '@testing-library/react'
import { ELIOTT, renderApp } from './render'

const flakes = () => document.querySelectorAll('img[src="/floco.png"]')

test('snow falls on the login screen and on the home screen', async () => {
  const { user } = renderApp()
  await screen.findByRole('button', { name: 'Se connecter' })
  expect(flakes().length).toBeGreaterThan(0)

  await user.type(screen.getByLabelText('Email'), ELIOTT.email)
  await user.type(screen.getByLabelText('Mot de passe'), ELIOTT.password)
  await user.click(screen.getByRole('button', { name: 'Se connecter' }))
  await screen.findByRole('heading', { name: 'ELIOTT' })

  expect(flakes().length).toBeGreaterThan(0)
})
