import { screen, within } from '@testing-library/react'
import { ELIOTT, renderApp } from './render'

test('the bottom bar switches between Tricount and Listes, the header leads back home', async () => {
  const { user } = renderApp({ loggedInAs: ELIOTT.id })
  await user.click(await screen.findByRole('button', { name: 'Tricount' }))
  const bar = within(screen.getByRole('navigation'))
  expect(await screen.findByRole('button', { name: 'Ajouter une depense' })).toBeInTheDocument()

  await user.click(bar.getByRole('button', { name: 'Listes' }))
  expect(await screen.findByRole('list', { name: 'Liste de courses' })).toBeInTheDocument()

  await user.click(bar.getByRole('button', { name: 'Tricount' }))
  expect(await screen.findByRole('button', { name: 'Ajouter une depense' })).toBeInTheDocument()

  await user.click(within(screen.getByRole('banner')).getByRole('button', { name: 'ELIOTT, accueil' }))
  expect(await screen.findByRole('heading', { name: 'ELIOTT' })).toBeInTheDocument()
  expect(screen.queryByRole('navigation')).not.toBeInTheDocument()
})

test('Tricount and Listes keep a header with the Flatmate’s name and the log out button', async () => {
  const { user } = renderApp({ loggedInAs: ELIOTT.id })

  await user.click(await screen.findByRole('button', { name: 'Listes' }))

  const header = within(screen.getByRole('banner'))
  expect(header.getByText('ELIOTT')).toBeInTheDocument()
  expect(header.getByRole('button', { name: 'Se deconnecter' })).toBeInTheDocument()
})
