import React from 'react'
import { expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { DefaultFormVisibility } from './DefaultFormVisibility'
import { DefaultFieldBoundaries } from './DefaultFieldBoundaries'
import { FieldVisibilityDefaults } from './FieldVisibilityDefaults'

it('inherits form visibility for omitted and undefined options and honors defined overrides', async () => {
  const screen = await render(<DefaultFormVisibility />)
  const inherited = screen.getByRole('status', { name: 'Inherited errors' })
  const overridden = screen.getByRole('status', { name: 'Overridden errors' })
  const undefinedVisibility = screen.getByRole('status', {
    name: 'Undefined visibility errors',
  })

  await expect.element(inherited).toHaveTextContent('None')
  await expect.element(overridden).toHaveTextContent('None')
  await expect.element(undefinedVisibility).toHaveTextContent('None')

  await screen.getByRole('textbox', { name: 'Inherited name' }).fill('Edited')
  await expect.element(inherited).toHaveTextContent('Inherited error')

  await screen
    .getByRole('textbox', { name: 'Undefined visibility' })
    .fill('Edited')
  await expect.element(undefinedVisibility).toHaveTextContent('Inherited error')

  await screen.getByRole('button', { name: 'Submit overridden' }).click()
  await expect.element(overridden).toHaveTextContent('None')
})

it('routes descendant errors to local field boundaries and honors false and undefined', async () => {
  const screen = await render(<DefaultFieldBoundaries />)

  await screen.getByRole('button', { name: 'Submit form' }).click()

  await expect
    .element(screen.getByRole('status', { name: 'Direct errors' }))
    .toHaveTextContent('Direct error')
  await expect
    .element(screen.getByRole('status', { name: 'Array errors' }))
    .toHaveTextContent('Array error')
  await expect
    .element(screen.getByRole('status', { name: 'Overridden errors' }))
    .toHaveTextContent('None')
  await expect
    .element(screen.getByRole('status', { name: 'Cleared errors' }))
    .toHaveTextContent('None')
  await expect
    .element(screen.getByRole('status', { name: 'Group field errors' }))
    .toHaveTextContent('Group field error')
  await expect
    .element(screen.getByRole('status', { name: 'Group array errors' }))
    .toHaveTextContent('Group array error')
})

it('restores field visibility defaults when a local override becomes undefined', async () => {
  const screen = await render(<FieldVisibilityDefaults />)
  await expect
    .element(screen.getByRole('status', { name: 'Inherited field errors' }))
    .toHaveTextContent('None')
  await expect
    .element(screen.getByRole('status', { name: 'Overridden field errors' }))
    .toHaveTextContent('Overridden error')
  await expect
    .element(
      screen.getByRole('status', { name: 'Undefined field visibility errors' }),
    )
    .toHaveTextContent('None')
  const cleared = screen.getByRole('status', { name: 'Cleared field errors' })
  await expect.element(cleared).toHaveTextContent('Cleared error')
  await screen.getByRole('button', { name: 'Toggle field override' }).click()
  await screen.getByRole('textbox', { name: 'Cleared field' }).fill('Edited')
  await expect.element(cleared).toHaveTextContent('None')
  await screen.getByRole('button', { name: 'Toggle field override' }).click()
  await screen
    .getByRole('textbox', { name: 'Cleared field' })
    .fill('Edited again')
  await expect.element(cleared).toHaveTextContent('Cleared error')
})
