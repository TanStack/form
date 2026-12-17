import React from 'react'
import { expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { ArrayReplacement } from './ArrayReplacement'

it('displays a replacement array with the same length', async () => {
  const screen = await render(<ArrayReplacement />)

  await expect
    .element(screen.getByRole('status', { name: 'First item' }))
    .toHaveTextContent('A')
  await screen.getByRole('button', { name: 'Replace array' }).click()
  await expect
    .element(screen.getByRole('status', { name: 'First item' }))
    .toHaveTextContent('B')
})

it.each(['Reset keeping errors', 'Reset items keeping errors'])(
  'displays the restored array after %s',
  async (resetButton) => {
    const screen = await render(<ArrayReplacement />)
    const firstItem = screen.getByRole('status', { name: 'First item' })

    await screen.getByRole('button', { name: 'Replace array' }).click()
    await expect.element(firstItem).toHaveTextContent('B')
    await screen.getByRole('button', { name: resetButton }).click()
    await expect.element(firstItem).toHaveTextContent('A')
  },
)
