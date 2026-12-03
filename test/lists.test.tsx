import { screen, waitFor, within } from '@testing-library/react'
import type { UserEvent } from '@testing-library/user-event'
import { ELIOTT, renderApp } from './render'

/** Names in the order shown, in the List with that name. */
const items = (list: string) => within(screen.getByRole('list', { name: list })).queryAllByRole('listitem').map((li) => li.getAttribute('aria-label'))
const item = (name: string) => within(screen.getByRole('listitem', { name }))

async function openLists() {
  const opened = renderApp({ loggedInAs: ELIOTT.id })
  await opened.user.click(await screen.findByRole('button', { name: 'Listes' }))
  await screen.findByRole('list', { name: 'Liste de courses' })
  return opened
}

async function add(user: UserEvent, field: string, name: string) {
  await user.type(screen.getByLabelText(field), name)
  await user.click(screen.getByRole('button', { name: 'Ajouter' }))
  await screen.findByRole('listitem', { name })
}

test('the Lists open on Courses; each pill shows its own List', async () => {
  const { user } = await openLists()
  expect(screen.getByRole('button', { name: 'Courses', pressed: true })).toBeInTheDocument()
  await add(user, 'Nouvel article', 'Carottes')

  await user.click(screen.getByRole('button', { name: 'Envies' }))
  expect(screen.getByRole('button', { name: 'Envies', pressed: true })).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Courses', pressed: false })).toBeInTheDocument()
  expect(items('Envies')).toEqual([])
  await add(user, 'Nouvel article', 'Un canape')

  await user.click(screen.getByRole('button', { name: 'A faire' }))
  expect(items('A faire')).toEqual([])
  await add(user, 'Nouvelle tache', 'Sortir les poubelles')

  await user.click(screen.getByRole('button', { name: 'Courses' }))
  expect(items('Liste de courses')).toEqual(['Carottes'])
  await user.click(screen.getByRole('button', { name: 'Envies' }))
  expect(items('Envies')).toEqual(['Un canape'])
})

test('a task is marked done, and put back to do', async () => {
  const { user } = await openLists()
  await user.click(screen.getByRole('button', { name: 'A faire' }))
  await add(user, 'Nouvelle tache', 'Aspirateur')

  await user.click(item('Aspirateur').getByRole('button', { name: 'Marquer Aspirateur fait' }))
  await user.click(await item('Aspirateur').findByRole('button', { name: 'Remettre Aspirateur a faire' }))

  expect(await item('Aspirateur').findByRole('button', { name: 'Marquer Aspirateur fait' })).toBeInTheDocument()
})

test('clearing the done tasks leaves the other Lists alone', async () => {
  const { user, backend } = await openLists()
  await backend.addShoppingItem({ list: 'shopping', name: 'Pain', addedAt: new Date('2026-11-07T16:00:00Z') })
  const [pain] = await backend.listShoppingItems()
  await backend.setShoppingItemBought(pain.id, new Date('2026-11-07T16:30:00Z'))
  await user.click(screen.getByRole('button', { name: 'A faire' }))
  await add(user, 'Nouvelle tache', 'Aspirateur')
  await add(user, 'Nouvelle tache', 'Vaisselle')
  await user.click(item('Aspirateur').getByRole('button', { name: 'Marquer Aspirateur fait' }))
  await item('Aspirateur').findByRole('button', { name: 'Remettre Aspirateur a faire' })

  await user.click(screen.getByRole('button', { name: 'Vider les taches faites' }))
  await user.click(within(screen.getByRole('alertdialog', { name: /Tout est fait \?/ })).getByRole('button', { name: 'Vider' }))

  await waitFor(() => expect(items('A faire')).toEqual(['Vaisselle']))
  await user.click(screen.getByRole('button', { name: 'Courses' }))
  expect(items('Liste de courses')).toEqual(['Pain'])
})
