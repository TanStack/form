import React from 'react'
import { expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { promiseWithResolvers } from '../../test-utils'
import { PendingFieldValidation } from './PendingFieldValidation'

it('disables submission for the form and only the group with a pending field validator', async () => {
  const pending = promiseWithResolvers<null>()
  const screen = await render(
    <PendingFieldValidation validate={() => pending.promise} />,
  )
  const shipping = screen.getByRole('button', { name: 'Save shipping' })
  const billing = screen.getByRole('button', { name: 'Save billing' })
  const all = screen.getByRole('button', { name: 'Save all' })

  await screen
    .getByRole('textbox', { name: 'Shipping address' })
    .fill('Main Street')
  await expect.element(shipping).toBeDisabled()
  await expect.element(all).toBeDisabled()
  await expect.element(billing).toBeEnabled()

  pending.resolve(null)
  await expect.element(shipping).toBeEnabled()
  await expect.element(all).toBeEnabled()
})
