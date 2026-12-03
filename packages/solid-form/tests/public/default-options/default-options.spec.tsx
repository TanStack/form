import { render } from 'solid-js/web'
import { expect, it, onTestFinished, vi } from 'vitest'
import { page } from 'vitest/browser'
import { createGroupFieldDefaults } from './GroupFieldDefaults'

it('preserves omitted and explicitly undefined listeners through reactive group props', async () => {
  const onDefault = vi.fn()
  const GroupFieldDefaults = createGroupFieldDefaults(onDefault)
  const container = document.createElement('div')
  document.body.append(container)
  onTestFinished(() => container.remove())
  const dispose = render(() => <GroupFieldDefaults />, container)
  onTestFinished(dispose)

  await page.getByRole('textbox', { name: 'Inherited name' }).fill('Tony')
  expect(onDefault).toHaveBeenCalledExactlyOnceWith('guest.inherited')

  await page.getByRole('textbox', { name: 'Cleared name' }).fill('Rodney')
  await expect
    .element(page.getByRole('textbox', { name: 'Cleared name' }))
    .toHaveValue('Rodney')
  expect(onDefault).toHaveBeenCalledExactlyOnceWith('guest.inherited')
})
