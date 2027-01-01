import { render } from 'vitest-browser-angular'
import { describe, expect, it } from 'vitest'
import { SharedForm } from './SharedForm'

describe('TanStackForm', () => {
  it('types a reusable child component and keeps its field reactive', async () => {
    const screen = await render(SharedForm)
    const lastName = screen.getByLabelText('Last name:')
    await expect.element(lastName).toHaveValue('Lovelace')
    await lastName.fill('Hopper')
    await expect
      .element(screen.getByLabelText('Current last name'))
      .toHaveTextContent('Hopper')
  })
})
