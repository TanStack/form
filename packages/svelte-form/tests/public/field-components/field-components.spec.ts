import { expect, it } from 'vitest'
import { render } from 'vitest-browser-svelte'
import BookingForm from './BookingForm.svelte'
import SiblingForms from './SiblingForms.svelte'
import GroupedArray from './GroupedArray.svelte'

it('keeps a local array component mounted through edits and reset after mount validation', async () => {
  const { getByRole, getByText } = await render(GroupedArray)
  const add = getByRole('button', { name: /Add item/ })
  await expect.element(getByText('Add another item')).toBeVisible()
  await add.click()
  await expect.element(getByRole('status')).toHaveTextContent('First, Item 1')
  await expect.element(add).toHaveTextContent('Add item (1 added)')
  await getByRole('button', { name: 'Reset' }).click()
  await expect.element(getByRole('status')).toHaveTextContent('First')
  await add.click()
  await expect.element(getByRole('status')).toHaveTextContent('First, Item 2')
})

it('keeps sibling inputs separate as the injected field changes names', async () => {
  const { getByRole } = await render(SiblingForms)
  const bio = getByRole('textbox', { name: 'bio' })
  await bio.fill('Editor')
  await expect
    .element(getByRole('status', { name: 'bio' }))
    .toHaveTextContent('Editor')
  await expect
    .element(getByRole('status', { name: 'arrival' }))
    .toHaveTextContent('2026-01-01')
  await getByRole('button', { name: 'Edit departure' }).click()
  const departure = getByRole('status', { name: 'departure' })
  await expect.element(departure).toHaveTextContent('2026-01-02')
  await getByRole('button', { name: 'Clear date' }).click()
  await expect.element(departure).toHaveTextContent('Empty')
  await expect.element(bio).toHaveValue('Editor')
})

it('uses a shared date picker after mount validation and a bound form reset', async () => {
  const { getByLabelText, getByRole, getByText } = await render(BookingForm)
  const date = getByLabelText('startDate')
  await expect.element(getByText('Choose a date')).toBeVisible()
  await date.fill('2026-01-01')
  await expect.element(getByRole('status')).toHaveTextContent('2026-01-01')
  await getByRole('button', { name: 'Reset' }).click()
  await expect.element(date).toHaveValue('')
  await date.fill('2026-01-02')
  await expect.element(getByRole('status')).toHaveTextContent('2026-01-02')
})
