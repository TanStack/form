import React from 'react'
import { expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { LanguageForm, StandaloneChoice } from './LanguageForm'

it('injects the same field into generic and ordinary components', async () => {
  const screen = await render(<LanguageForm />)
  const language = screen.getByRole('status')
  await expect.element(language).toHaveTextContent('en')
  await userEvent.click(screen.getByRole('button', { name: 'Choose fr' }))
  await expect.element(language).toHaveTextContent('fr')
  await userEvent.click(screen.getByRole('button', { name: 'Choose en' }))
  await expect.element(language).toHaveTextContent('en')
})

it('renders the current field value and updates it through the generic component', async () => {
  const screen = await render(<LanguageForm />)
  await userEvent.click(screen.getByRole('button', { name: 'French (en)' }))
  await expect.element(screen.getByRole('status')).toHaveTextContent('fr')
  await expect
    .element(screen.getByRole('button', { name: 'French (fr)' }))
    .toBeVisible()
})

it('accepts an explicit field without registering the component', async () => {
  const screen = await render(<StandaloneChoice />)
  await userEvent.click(screen.getByRole('button', { name: 'ENGLISH (fr)' }))
  await expect
    .element(screen.getByRole('button', { name: 'ENGLISH (en)' }))
    .toBeVisible()
})
