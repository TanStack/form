import React from 'react'
import { expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { promiseWithResolvers } from '../../test-utils'
import { Address, PendingValidation, SignIn } from './ResetFieldErrors'

it('clears a rejected password and keeps its submission error until the next edit', async () => {
  const screen = await render(<SignIn />)
  const password = screen.getByLabelText('Password', { exact: true })
  const error = screen.getByLabelText('Password error')
  await password.fill('wrong')
  await screen.getByText('Sign in').click()

  await expect.element(password).toHaveValue('')
  await expect.element(error).toHaveTextContent('Incorrect password')
  await expect
    .element(screen.getByLabelText('Valid'))
    .toHaveTextContent('false')

  await password.fill('retry')
  await expect.element(error).toBeEmptyDOMElement()
  await expect.element(screen.getByLabelText('Valid')).toHaveTextContent('true')
})

it('keeps only the target field’s errors while resetting its value and dirty state', async () => {
  const onReset = vi.fn()
  const screen = await render(<Address onReset={onReset} />)
  const street = screen.getByLabelText('Street', { exact: true })
  const streetError = screen.getByLabelText('Street error')
  const addressError = screen.getByLabelText('Address error')
  await street.fill('Main')
  await expect.element(streetError).toHaveTextContent('Unknown street')
  await expect.element(addressError).toHaveTextContent('Unknown address')
  await expect.element(screen.getByLabelText('Dirty')).toHaveTextContent('true')

  await screen.getByText('Restore address').click()

  await expect.element(street).toHaveValue('')
  await expect.element(streetError).toBeEmptyDOMElement()
  await expect.element(addressError).toHaveTextContent('Unknown address')
  await expect
    .element(screen.getByLabelText('Dirty'))
    .toHaveTextContent('false')
  expect(onReset).toHaveBeenCalled()

  await screen.getByText('Clear address').click()
  await expect.element(addressError).toBeEmptyDOMElement()
})

it('cancels pending validation even when keeping errors', async () => {
  const pending = promiseWithResolvers<string>()
  let signal: AbortSignal | undefined
  const screen = await render(
    <PendingValidation
      validate={(current) => {
        signal = current
        return pending.promise
      }}
    />,
  )
  const validating = screen.getByLabelText('Validating')
  await screen.getByLabelText('Name').fill('Ada')
  await expect.element(validating).toHaveTextContent('true')

  await screen.getByText('Reset').click()
  expect(signal?.aborted).toBe(true)
  pending.resolve('Late error')
  await expect.element(validating).toHaveTextContent('false')
  await expect.element(screen.getByLabelText('Error')).toBeEmptyDOMElement()
})
