import React from 'react'
import { expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { createListenerDefaults } from './ListenerDefaults'
import { createInvalidSubmitDefaults } from './InvalidSubmitDefaults'
import type { DefaultOptionBehavior } from '../../../src'

const cases: Array<{
  behaviour: DefaultOptionBehavior | 'bare'
  localOption: 'omitted' | 'undefined' | 'defined'
  expected: Array<string>
}> = [
  { behaviour: 'bare', localOption: 'omitted', expected: ['default'] },
  { behaviour: 'bare', localOption: 'undefined', expected: [] },
  { behaviour: 'bare', localOption: 'defined', expected: ['local'] },
  {
    behaviour: 'replaceDefault',
    localOption: 'omitted',
    expected: ['default'],
  },
  { behaviour: 'replaceDefault', localOption: 'undefined', expected: [] },
  { behaviour: 'replaceDefault', localOption: 'defined', expected: ['local'] },
  { behaviour: 'defaultFirst', localOption: 'omitted', expected: ['default'] },
  {
    behaviour: 'defaultFirst',
    localOption: 'undefined',
    expected: ['default'],
  },
  {
    behaviour: 'defaultFirst',
    localOption: 'defined',
    expected: ['default', 'local'],
  },
  { behaviour: 'localFirst', localOption: 'omitted', expected: ['default'] },
  { behaviour: 'localFirst', localOption: 'undefined', expected: ['default'] },
  {
    behaviour: 'localFirst',
    localOption: 'defined',
    expected: ['local', 'default'],
  },
]

it.each(cases)(
  'resolves $localOption form and field listeners with $behaviour defaults',
  async ({ behaviour, localOption, expected }) => {
    const onFormEvent = vi.fn()
    const onFieldEvent = vi.fn()
    const ListenerDefaults = createListenerDefaults(
      behaviour,
      onFormEvent,
      onFieldEvent,
    )
    const screen = await render(<ListenerDefaults localOption={localOption} />)

    await screen
      .getByRole('textbox', { name: 'Name', exact: true })
      .fill('Tony')

    expect(onFormEvent.mock.calls).toEqual(expected.map((source) => [source]))
    expect(onFieldEvent.mock.calls).toEqual(
      expected.map((source) => [source, 'name']),
    )
  },
)

it('inherits field listeners for group subfields rendered through either API', async () => {
  const onFieldEvent = vi.fn()
  const ListenerDefaults = createListenerDefaults('bare', vi.fn(), onFieldEvent)
  const screen = await render(<ListenerDefaults localOption="omitted" />)

  await screen.getByRole('textbox', { name: 'Relative name' }).fill('Tony')
  await screen.getByRole('textbox', { name: 'Absolute name' }).fill('Rodney')

  expect(onFieldEvent.mock.calls).toEqual([
    ['default', 'details.relative'],
    ['default', 'details.absolute'],
  ])
})

it.each(cases)(
  'resolves $localOption form and group invalid callbacks with $behaviour defaults',
  async ({ behaviour, localOption, expected }) => {
    const onFormInvalid = vi.fn()
    const onGroupInvalid = vi.fn()
    const InvalidSubmitDefaults = createInvalidSubmitDefaults(
      behaviour,
      onFormInvalid,
      onGroupInvalid,
    )
    const screen = await render(
      <InvalidSubmitDefaults localOption={localOption} />,
    )

    await screen.getByRole('button', { name: 'Submit invalid form' }).click()
    await expect
      .element(
        screen.getByRole('status', { name: 'Completed form submissions' }),
      )
      .toHaveTextContent('1')
    expect(onFormInvalid.mock.calls).toEqual(expected.map((source) => [source]))

    onGroupInvalid.mockClear()
    await screen.getByRole('button', { name: 'Submit invalid group' }).click()
    await expect
      .element(
        screen.getByRole('status', { name: 'Completed group submissions' }),
      )
      .toHaveTextContent('1')
    expect(onGroupInvalid.mock.calls).toEqual(
      expected.map((source) => [source]),
    )
  },
)

it.each<{
  behaviour: DefaultOptionBehavior | 'bare'
  defined: Array<string>
  cleared: Array<string>
}>([
  { behaviour: 'bare', defined: ['local'], cleared: [] },
  { behaviour: 'replaceDefault', defined: ['local'], cleared: [] },
  {
    behaviour: 'defaultFirst',
    defined: ['default', 'local'],
    cleared: ['default'],
  },
  {
    behaviour: 'localFirst',
    defined: ['local', 'default'],
    cleared: ['default'],
  },
])(
  'updates form and group invalid callbacks with $behaviour defaults',
  async ({ behaviour, defined, cleared }) => {
    const onFormInvalid = vi.fn()
    const onGroupInvalid = vi.fn()
    const InvalidSubmitDefaults = createInvalidSubmitDefaults(
      behaviour,
      onFormInvalid,
      onGroupInvalid,
    )
    const screen = await render(<InvalidSubmitDefaults localOption="defined" />)

    await screen.getByRole('button', { name: 'Submit invalid form' }).click()
    await expect
      .element(
        screen.getByRole('status', { name: 'Completed form submissions' }),
      )
      .toHaveTextContent('1')
    expect(onFormInvalid.mock.calls).toEqual(defined.map((source) => [source]))

    onGroupInvalid.mockClear()
    await screen.getByRole('button', { name: 'Submit invalid group' }).click()
    await expect
      .element(
        screen.getByRole('status', { name: 'Completed group submissions' }),
      )
      .toHaveTextContent('1')
    expect(onGroupInvalid.mock.calls).toEqual(defined.map((source) => [source]))

    onFormInvalid.mockClear()
    onGroupInvalid.mockClear()
    await screen.getByRole('button', { name: 'Clear local callback' }).click()
    await screen.getByRole('button', { name: 'Submit invalid form' }).click()
    await expect
      .element(
        screen.getByRole('status', { name: 'Completed form submissions' }),
      )
      .toHaveTextContent('2')
    expect(onFormInvalid.mock.calls).toEqual(cleared.map((source) => [source]))

    onGroupInvalid.mockClear()
    await screen.getByRole('button', { name: 'Submit invalid group' }).click()
    await expect
      .element(
        screen.getByRole('status', { name: 'Completed group submissions' }),
      )
      .toHaveTextContent('2')
    expect(onGroupInvalid.mock.calls).toEqual(cleared.map((source) => [source]))

    onFormInvalid.mockClear()
    onGroupInvalid.mockClear()
    await screen.getByRole('button', { name: 'Inherit callback' }).click()
    await screen.getByRole('button', { name: 'Submit invalid form' }).click()
    await expect
      .element(
        screen.getByRole('status', { name: 'Completed form submissions' }),
      )
      .toHaveTextContent('3')
    expect(onFormInvalid.mock.calls).toEqual([['default']])

    onGroupInvalid.mockClear()
    await screen.getByRole('button', { name: 'Submit invalid group' }).click()
    await expect
      .element(
        screen.getByRole('status', { name: 'Completed group submissions' }),
      )
      .toHaveTextContent('3')
    expect(onGroupInvalid.mock.calls).toEqual([['default']])
  },
)
