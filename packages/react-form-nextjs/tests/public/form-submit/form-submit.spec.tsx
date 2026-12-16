import { expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { SignupForm } from './SignupForm'

it('restores action errors and clears them after a successful hydrated submission', async () => {
  const screen = await render(<SignupForm />)
  const name = screen.getByRole('textbox', { name: 'Name' })
  await name.fill(' admin ')
  await screen.getByRole('button', { name: 'Submit action' }).click()
  await expect
    .element(screen.getByRole('alert'))
    .toHaveTextContent('Name taken')
  await expect.element(name).toHaveValue(' admin ')

  await name.fill('Ada')
  await screen.getByRole('button', { name: 'Submit values' }).click()
  await expect.element(screen.getByText('Signed up')).toBeVisible()
  await expect.element(screen.getByRole('alert')).not.toBeInTheDocument()
  await expect.element(name).toHaveValue('')
})
