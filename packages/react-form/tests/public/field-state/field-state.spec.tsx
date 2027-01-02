import React from 'react'
import { expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { ArrayReplacement } from './ArrayReplacement'
import { UnmountedField } from './UnmountedField'
import { WatchUntilMount } from './WatchUntilMount'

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

it('skips a pristine field when submitting after unmount cleanup', async () => {
  const screen = await render(<UnmountedField />)
  await screen.getByRole('button', { name: 'Skip nickname' }).click()
  await expect
    .element(screen.getByRole('status', { name: 'Submitted' }))
    .toHaveTextContent('true')
})

it('updates a field mounted as its last listener stops watching it', async () => {
  const screen = await render(<WatchUntilMount />)
  await screen.getByRole('button', { name: 'Add nickname' }).click()
  await screen.getByRole('button', { name: 'Fill nickname' }).click()
  await expect
    .element(screen.getByRole('status', { name: 'Nickname' }))
    .toHaveTextContent('Taken')
})
