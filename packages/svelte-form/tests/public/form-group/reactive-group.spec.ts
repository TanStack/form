import { expect, it } from 'vitest'
import { render } from 'vitest-browser-svelte'
import ReactiveGroup from './ReactiveGroup.svelte'

it('tracks group values and submission attempts independently while keeping state live', async () => {
  const values: Array<unknown> = []
  const attempts: Array<number> = []
  const { getByRole } = await render(ReactiveGroup, {
    onValue: (value) => values.push(value),
    onAttempts: (count) => attempts.push(count),
  })

  await getByRole('button', { name: 'Rename guest' }).click()
  expect(attempts).toEqual([0])

  await getByRole('button', { name: 'Submit guest' }).click()
  await expect
    .element(getByRole('status'))
    .toHaveTextContent('Same state Same group')
  expect(attempts).toEqual([0, 1])
  expect(values).toEqual([{ name: 'Tony' }, { name: 'Luca' }])
})
