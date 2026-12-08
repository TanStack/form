import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { defineOnce, mount } from '../../utils.js'
import { SharedForm } from './SharedForm.js'

defineOnce('lit-annotation-form', SharedForm)

it('keeps fields reactive through reusable controller and field annotations', async () => {
  await mount<SharedForm>('lit-annotation-form')
  const checkbox = page.getByRole('checkbox', { name: 'Enabled' })
  const value = page.getByRole('status', { name: 'Current enabled value' })

  await expect.element(checkbox).not.toBeChecked()
  await expect.element(value).toHaveTextContent('Disabled')
  await checkbox.click()
  await expect.element(checkbox).toBeChecked()
  await expect.element(value).toHaveTextContent('Enabled')
})
