import React from 'react'
import { expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { EmptyOptions } from './EmptyOptions'

it('edits and submits a form created with an empty options object', async () => {
  const onSubmit = vi.fn()
  const screen = await render(<EmptyOptions onSubmit={onSubmit} />)

  await expect
    .element(screen.getByRole('textbox', { name: 'Name' }))
    .toHaveValue('Alice')
  await screen.getByRole('textbox', { name: 'Name' }).fill('Bob')
  await screen.getByRole('button', { name: 'Submit' }).click()

  await vi.waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ name: 'Bob' }))
})
