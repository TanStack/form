import { expect, it } from 'vitest'
import { render } from 'vitest-browser-svelte'
import RegistrationForm from './RegistrationForm.svelte'

it('registers once per field name when a mount listener increments reactive state', async () => {
  const unmounted: Array<string> = []
  const { getByRole, unmount } = await render(RegistrationForm, {
    onUnmount: (name) => unmounted.push(name),
  })

  const mounts = getByRole('status')
  await expect.element(mounts).toHaveTextContent(1)
  expect(unmounted).toEqual([])

  await getByRole('button', { name: 'Edit last name' }).click()
  await expect.element(mounts).toHaveTextContent(2)
  expect(unmounted).toEqual(['firstName'])

  await unmount()
  expect(unmounted).toEqual(['firstName', 'lastName'])
})
