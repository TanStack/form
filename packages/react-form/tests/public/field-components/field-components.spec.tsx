import React from 'react'
import { expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { FieldComponents } from './FieldComponents'
import { BookingForm } from './BookingForm'
import { SiblingForms } from './SiblingForms'

it('injects selected field props and preserves props on branded components', async () => {
  const screen = await render(<FieldComponents />)

  await expect.element(screen.getByText('Choose a name')).toBeVisible()
  await screen.getByRole('textbox', { name: 'Name' }).fill('Ada')
  await expect
    .element(screen.getByRole('status', { name: 'Name summary' }))
    .toHaveTextContent('Ada')

  await screen.getByRole('radio', { name: 'blue' }).click()
  await expect
    .element(screen.getByRole('status', { name: 'Selected color' }))
    .toHaveTextContent('blue')
})

it('keeps local controls bound to their own forms across rerenders', async () => {
  const screen = await render(<SiblingForms />)
  const name = screen.getByRole('textbox', { name: 'Name' })
  await name.fill('Ada')
  await screen.rerender(<SiblingForms />)
  await expect.element(name).toHaveFocus()
  await expect
    .element(screen.getByRole('status', { name: 'name' }))
    .toHaveTextContent('Ada')
  await expect
    .element(screen.getByRole('textbox', { name: 'Bio' }))
    .toHaveValue('Writer')
  await expect
    .element(screen.getByRole('status', { name: 'bio' }))
    .toHaveTextContent('Writer')
})

it('provides local controls on fields with mount errors and after reset', async () => {
  const screen = await render(<BookingForm />)
  await expect.element(screen.getByText('Choose a date')).toBeVisible()
  const picker = screen.getByLabelText('Start date')
  await picker.fill('2026-01-01')
  await expect.element(picker).toHaveValue('2026-01-01')
  await screen.getByRole('button', { name: 'Reset' }).click()
  await expect.element(picker).toHaveValue('')
  await picker.fill('2026-02-01')
  await expect.element(picker).toHaveValue('2026-02-01')
})
