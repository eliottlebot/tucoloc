import { screen } from '@testing-library/react'
import { ELIOTT, renderApp } from './render'

test('the app opens on the home screen: the Flatmate’s name, Tricount and Listes, without header or bottom bar', async () => {
  renderApp({ loggedInAs: ELIOTT.id })

  expect(await screen.findByRole('heading', { name: 'ELIOTT' })).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Tricount' })).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Listes' })).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Se deconnecter' })).toBeInTheDocument()
  expect(screen.queryByRole('banner')).not.toBeInTheDocument()
  expect(screen.queryByRole('navigation')).not.toBeInTheDocument()
})

test('the home screen leads to Tricount and to Listes', async () => {
  const { user } = renderApp({ loggedInAs: ELIOTT.id })

  await user.click(await screen.findByRole('button', { name: 'Tricount' }))
  expect(await screen.findByRole('button', { name: 'Ajouter une depense' })).toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: 'ELIOTT, accueil' }))
  await user.click(await screen.findByRole('button', { name: 'Listes' }))
  expect(await screen.findByRole('list', { name: 'Liste de courses' })).toBeInTheDocument()
})
