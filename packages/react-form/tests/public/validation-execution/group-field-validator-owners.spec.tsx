import React from 'react'
import { expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { GroupFieldValidatorOwners } from './GroupFieldValidatorOwners'

it('reads root form values in group field validators while watching relative paths', async () => {
  const screen = await render(<GroupFieldValidatorOwners />)
  const nameValidation = screen.getByRole('status', { name: 'Name validation' })
  const aliasValidation = screen.getByRole('status', {
    name: 'Alias validation',
  })

  await screen.getByRole('spinbutton', { name: 'Budget' }).fill('200')
  await screen.getByRole('textbox', { name: 'Name', exact: true }).fill('Grace')

  await expect.element(nameValidation).toHaveTextContent('Grace: 200, initial')
  await expect.element(aliasValidation).toHaveTextContent('initial: Grace, 200')

  await screen.getByRole('button', { name: 'Add alias' }).click()

  await expect
    .element(nameValidation)
    .toHaveTextContent('Grace: 200, initial, added')
  await expect
    .element(aliasValidation)
    .toHaveTextContent('initial, added: Grace, 200')
})
