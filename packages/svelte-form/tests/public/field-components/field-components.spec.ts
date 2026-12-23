import { expect, it } from 'vitest'
import { render } from 'vitest-browser-svelte'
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
