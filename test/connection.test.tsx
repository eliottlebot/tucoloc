import { screen, within } from '@testing-library/react'
import { ELIOTT, renderApp } from './render'

const NO_CONNECTION = "broke ass don't got no signal"

async function openListsWith(name: string) {
  const opened = renderApp({ loggedInAs: ELIOTT.id })
  await opened.user.click(await screen.findByRole('button', { name: 'Listes' }))
  await opened.user.type(await screen.findByLabelText('Nouvel article'), name)
  return opened
}

test('adding an Item without connection says so, and the Item is not listed', async () => {
  const { backend, user } = await openListsWith('Carottes')

  backend.goOffline()
  await user.click(screen.getByRole('button', { name: 'Ajouter' }))

  expect(await screen.findByRole('alert')).toHaveTextContent(NO_CONNECTION)
  expect(screen.queryByRole('listitem', { name: 'Carottes' })).not.toBeInTheDocument()
})

test('without connection a sad or a pissed Tuco shows, and goes away with the message', async () => {
  const { backend, user } = await openListsWith('Carottes')
  const tuco = () => screen.queryByRole('img', { name: /^Tuco (triste|enerve)$/ })
  expect(tuco()).not.toBeInTheDocument()

  backend.goOffline()
  await user.click(screen.getByRole('button', { name: 'Ajouter' }))
  expect(within(await screen.findByRole('alert')).getByRole('img', { name: /^Tuco (triste|enerve)$/ })).toBeInTheDocument()

  backend.goOnline()
  await user.click(screen.getByRole('button', { name: 'Ajouter' }))
  await screen.findByRole('listitem', { name: 'Carottes' })
  expect(tuco()).not.toBeInTheDocument()
})

test('the message goes away once a later call gets through', async () => {
  const { backend, user } = await openListsWith('Carottes')
  backend.goOffline()
  await user.click(screen.getByRole('button', { name: 'Ajouter' }))
  await screen.findByText(NO_CONNECTION)

  backend.goOnline()
  await user.click(screen.getByRole('button', { name: 'Ajouter' }))

  expect(await screen.findByRole('listitem', { name: 'Carottes' })).toBeInTheDocument()
  expect(screen.queryByText(NO_CONNECTION)).not.toBeInTheDocument()
})

test('an Expense saved without connection says so and is not listed', async () => {
  const { backend, user } = renderApp({ loggedInAs: ELIOTT.id })
  await user.click(await screen.findByRole('button', { name: 'Tricount' }))
  await user.click(await screen.findByRole('button', { name: 'Ajouter une depense' }))
  await user.type(screen.getByLabelText('Titre'), 'Courses')
  await user.type(screen.getByLabelText('Prix'), '12,60')

  backend.goOffline()
  await user.click(screen.getByRole('button', { name: 'Enregistrer' }))

  expect(await screen.findByText(NO_CONNECTION)).toBeInTheDocument()
  expect(screen.getByLabelText('Titre')).toHaveValue('Courses')
  expect(screen.queryByRole('listitem', { name: 'Courses' })).not.toBeInTheDocument()
})
