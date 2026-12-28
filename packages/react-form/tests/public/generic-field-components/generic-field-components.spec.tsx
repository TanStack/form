import React from 'react'
import { expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { LanguageForm } from './LanguageForm'

it('injects the same field into generic and ordinary components', async () => {
  const screen = await render(<LanguageForm />)
  const language = screen.getByRole('status')
  await expect.element(language).toHaveTextContent('en')
  await userEvent.click(screen.getByRole('button', { name: 'Choose fr' }))
  await expect.element(language).toHaveTextContent('fr')
  await userEvent.click(screen.getByRole('button', { name: 'Choose en' }))
  await expect.element(language).toHaveTextContent('en')
})
