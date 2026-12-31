import React from 'react'
import { expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { RangeForm } from './Range'
import { FieldWithRef } from './FieldWithRef'
import { ArraySummary } from './ArraySummary'
import { StatefulField } from './StatefulField'
import { AvailableControls, FieldComponents } from './FieldComponents'
import { GroupedFields } from './GroupedFields'
import { BookingForm } from './BookingForm'
import { SiblingForms } from './SiblingForms'
import {
  DirectField,
  ExplicitProps,
  OptionalField,
  NestedFields,
  createLazyFields,
} from './NestedFields'

it('keeps the parent and child controls bound to their own fields', async () => {
  const screen = await render(<NestedFields />)
  const parent = screen.getByLabelText('Parent', { exact: true })
  const nested = screen.getByLabelText('Nested parent')
  const child = screen.getByLabelText('Child', { exact: true })
  const explicit = screen.getByLabelText('Explicit child')

  async function expectValues(parentValue: string, childValue: string) {
    await expect.element(parent).toHaveValue(parentValue)
    await expect.element(nested).toHaveValue(parentValue)
    await expect.element(child).toHaveValue(childValue)
    await expect.element(explicit).toHaveValue(childValue)
  }

  await expectValues('P', 'C')
  await parent.fill('A')
  await expectValues('A', 'C')
  await child.fill('B')
  await expectValues('A', 'B')
  await nested.fill('D')
  await expectValues('D', 'B')
  await explicit.fill('E')
  await expectValues('D', 'E')
})

it('accepts an explicit field without an app form provider', async () => {
  const screen = await render(<DirectField />)
  const name = screen.getByLabelText('Name')
  await expect.element(name).toHaveValue('Ada')
  await name.fill('Grace')
  await expect.element(name).toHaveValue('Grace')
})

it('allows an omitted field outside a form', async () => {
  const screen = await render(<OptionalField />)
  await expect.element(screen.getByText('omitted')).toBeVisible()
})

it('keeps preparations independent and leaves plain registrations alone', async () => {
  const screen = await render(<RangeForm />)
  await expect
    .element(screen.getByLabelText('Start'))
    .toHaveTextContent('A to B')
  await expect.element(screen.getByLabelText('End')).toHaveTextContent('A to B')
  await expect
    .element(screen.getByLabelText('Plain'))
    .toHaveTextContent('B to A')
  await expect.element(screen.getByText('A', { exact: true })).toBeVisible()
})

it('inherits the field only when the optional prop is omitted', async () => {
  const screen = await render(<ExplicitProps />)
  await expect.element(screen.getByText('Ada')).toBeVisible()
  await screen.getByLabelText('First').fill('Grace')
  await expect.element(screen.getByText('Grace')).toBeVisible()
  await expect.element(screen.getByText('null')).toBeVisible()
  await expect.element(screen.getByText('undefined')).toBeVisible()
})

it('uses the latest outer field when nested lazy controls finish loading', async () => {
  const { promise, resolve } = Promise.withResolvers<void>()
  const LazyFields = createLazyFields(promise)
  const screen = await render(<LazyFields name="first" />)
  await expect.element(screen.getByText('Loading')).toBeVisible()
  await screen.rerender(<LazyFields name="last" />)
  resolve()

  const input = screen.getByLabelText('Memo lazy')
  await expect.element(input).toHaveValue('Lovelace')
  await input.fill('King')
  await expect.element(screen.getByLabelText('Lazy memo')).toHaveValue('King')
  await expect
    .element(screen.getByLabelText('Prepared lazy'))
    .toHaveValue('King')
  await expect
    .element(screen.getByLabelText('Direct lazy'))
    .toHaveValue('Child')
  await screen.rerender(<LazyFields name="first" />)
  await expect.element(input).toHaveValue('Ada')
})

it('keeps focus and local state as the bound editor follows a reset and a new field name', async () => {
  const screen = await render(<StatefulField name="first" />)
  const input = screen.getByLabelText('Editor')
  const edits = screen.getByLabelText('Edits')
  const fullName = screen.getByLabelText('Full name')

  await input.fill('Grace')
  await screen.rerender(<StatefulField name="first" />)
  await expect.element(input).toHaveFocus()
  await expect.element(input).toHaveValue('Grace')
  await expect.element(edits).toHaveTextContent('1')

  await userEvent.keyboard('{Escape}')
  await expect.element(input).toHaveFocus()
  await expect.element(input).toHaveValue('Ada')
  await expect.element(edits).toHaveTextContent('1')
  await input.fill('Augusta')
  await expect.element(fullName).toHaveTextContent('Augusta Lovelace')

  await screen.rerender(<StatefulField name="last" />)
  await expect.element(input).toHaveFocus()
  await expect.element(input).toHaveValue('Lovelace')
  await expect.element(edits).toHaveTextContent('2')
  await input.fill('King')
  await expect.element(fullName).toHaveTextContent('Augusta King')
})

it.each([
  { subscribeToMeta: false, callback: 'A, B unblurred' },
  { subscribeToMeta: true, callback: 'X, B blurred' },
])(
  'updates injected controls independently of the array callback with subscribeToMeta=$subscribeToMeta',
  async ({ subscribeToMeta, callback }) => {
    const screen = await render(
      <ArraySummary subscribeToMeta={subscribeToMeta} />,
    )
    const item = screen.getByLabelText('First item')
    const array = screen.getByLabelText('Callback')

    async function expectSummaries(expected: string) {
      await expect
        .element(screen.getByLabelText('Memo before'))
        .toHaveTextContent(expected)
      await expect
        .element(screen.getByLabelText('Memo after'))
        .toHaveTextContent(expected)
    }

    await item.fill('X')
    await expectSummaries('X, B unblurred')
    await screen.getByRole('button', { name: 'Blur array' }).click()
    await expectSummaries('X, B blurred')
    await item.fill('Y')
    await expectSummaries('Y, B blurred')
    await expect.element(array).toHaveTextContent(callback)
    await screen.getByRole('button', { name: 'Swap' }).click()
    await expectSummaries('B, Y blurred')
    await expect.element(array).toHaveTextContent('B, Y blurred')
    await screen.getByRole('button', { name: 'Append' }).click()
    await expectSummaries('B, Y, C blurred')
    await expect.element(array).toHaveTextContent('B, Y, C blurred')
  },
)

it('lists shared and local controls before first use and after edits', async () => {
  const screen = await render(<AvailableControls />)
  const controls = screen.getByLabelText('Controls')
  const labels = screen.getByLabelText('Labels')
  await expect.element(controls).toHaveTextContent('TextInput, labels')
  await expect.element(labels).toHaveTextContent('Short, Long')

  await screen.getByRole('textbox', { name: 'Name' }).fill('Ada')
  await expect.element(screen.getByText('Ada')).toBeVisible()
  await expect.element(controls).toHaveTextContent('TextInput, labels')
  await expect.element(labels).toHaveTextContent('Short, Long')
})

it('injects selected field props and preserves props on plain components', async () => {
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

it('uses the initial registrations for group fields mounted later', async () => {
  const screen = await render(<GroupedFields show={false} />)
  await screen.rerender(<GroupedFields show />)
  await expect.element(screen.getByText('home.name')).toBeVisible()
  await expect.element(screen.getByText('home.phones')).toBeVisible()
  await expect.element(screen.getByText('work.contact')).toBeVisible()
  await expect.element(screen.getByText('work.numbers')).toBeVisible()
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

it('forwards a ref to a registered field component', async () => {
  const screen = await render(<FieldWithRef />)
  await screen.getByRole('button', { name: 'Focus name' }).click()
  await expect.element(screen.getByLabelText('Name')).toHaveFocus()
})
