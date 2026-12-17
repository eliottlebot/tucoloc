import { screen, waitFor } from '@testing-library/react'
import { ELIOTT, renderApp } from './render'

const SAPIN = {
  label: 'Sapin',
  amountCents: 3000,
  date: '2026-12-03',
  payerId: ELIOTT.id,
  participantIds: [ELIOTT.id],
  creatorId: ELIOTT.id,
  createdAt: new Date('2026-11-05T13:00:00Z'),
}

test('Tricount and Listes, loaded from the home screen, open without waiting for the server', async () => {
  const { backend, user } = renderApp({ loggedInAs: ELIOTT.id })
  const loads = [vi.spyOn(backend, 'listExpenses'), vi.spyOn(backend, 'listSettlements'), vi.spyOn(backend, 'listShoppingItems')]
  await backend.createExpense(SAPIN)
  await backend.addShoppingItem({ list: 'shopping', name: 'Carottes', addedAt: new Date() })
  await screen.findByRole('heading', { name: 'ELIOTT' })
  await waitFor(() => loads.forEach((load) => expect(load).toHaveBeenCalled()))

  backend.goOffline()

  await user.click(screen.getByRole('button', { name: 'Tricount' }))
  expect(await screen.findByRole('listitem', { name: 'Sapin' })).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Listes' }))
  expect(await screen.findByRole('listitem', { name: 'Carottes' })).toBeInTheDocument()
})

test('a screen opened again shows what it showed last, while it reloads', async () => {
  const { backend, user } = renderApp({ loggedInAs: ELIOTT.id })
  await user.click(await screen.findByRole('button', { name: 'Tricount' }))
  await backend.createExpense(SAPIN)
  await screen.findByRole('listitem', { name: 'Sapin' })
  await user.click(screen.getByRole('button', { name: 'Listes' }))
  await screen.findByRole('list', { name: 'Liste de courses' })

  backend.goOffline()
  await user.click(screen.getByRole('button', { name: 'Tricount' }))

  expect(await screen.findByRole('listitem', { name: 'Sapin' })).toBeInTheDocument()
})
