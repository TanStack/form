import React from 'react'
import { expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { promiseWithResolvers } from '../../test-utils'
import { ScopedReset } from './ScopedReset'
import { createResetRows } from './ResetRows'
import { AsyncWrites } from './AsyncWrites'
import { RowEvents } from './RowEvents'
import { ListenerPasses } from './ListenerPasses'
import { GroupCleanup } from './GroupCleanup'
import { WatchOrigins } from './WatchOrigins'
import { ListenerWrites } from './ListenerWrites'

it('matches city and parent watches once per callback on blur', async () => {
  const report = vi.fn()
  const screen = await render(<WatchOrigins report={report} />)
  await screen.getByRole('button', { name: 'Blur' }).click()
  expect(report.mock.calls.flat()).toEqual([
    'parent blur',
    'city blur',
    'summary',
    'both billing.city',
    'billing billing.city',
    'validate parent',
    'validate both',
    'validate billing.city',
  ])
})
it('keeps earlier watch origins per callback when a direct event arrives', async () => {
  const report = vi.fn()
  const screen = await render(<WatchOrigins report={report} />)
  await screen.getByRole('button', { name: 'Country' }).click()
  await expect
    .poll(() => report.mock.calls.flat())
    .toEqual([
      'both country',
      'billing shipping.city',
      'parent change',
      'city change',
      'summary',
      'validate parent',
      'validate both',
      'delay country',
      'validate shipping.city',
      'delayed country Bern',
    ])
})
it.each([
  ['Edit', '12'],
  ['Silent', 'silent2'],
])(
  'clears both changed paths and preserves the first validation origin on %s',
  async (name, values) => {
    const report = vi.fn()
    const screen = await render(<ListenerWrites report={report} />)
    await screen.getByRole('button', { name }).click()
    expect(report).toHaveBeenCalledExactlyOnceWith('validate a ' + values)
    await expect
      .element(screen.getByRole('status', { name: 'A' }))
      .toHaveTextContent('ok')
    await expect
      .element(screen.getByRole('status', { name: 'B' }))
      .toHaveTextContent('ok')
    await expect
      .element(screen.getByRole('status', { name: 'C' }))
      .toHaveTextContent('C')
  },
)
it('restores once before reset callbacks and keeps writes through the replacement field', async () => {
  const report = vi.fn()
  const screen = await render(<ListenerWrites report={report} />)
  await screen.getByRole('button', { name: 'Edit' }).click()
  report.mockClear()
  await screen.getByRole('button', { name: 'Reset' }).click()
  expect(report.mock.calls.flat()).toEqual([
    'restored  false',
    'reset new',
    'validate a new2',
  ])
  await expect
    .element(screen.getByRole('status', { name: 'Values' }))
    .toHaveTextContent('new2')
})

it.each([
  {
    action: 'Swap',
    events: [
      'change',
      'first rows[1].x',
      'rows[1].x swap',
      'validate rows[1].x',
    ],
  },
  {
    action: 'Remove',
    events: ['change', 'first undefined', 'validate undefined'],
  },
  { action: 'Replace', events: ['rows[0].x new', 'validate rows'] },
])(
  'preserves the matched watch and live field identity on $action',
  async ({ action, events }) => {
    const report = vi.fn()
    const screen = await render(<RowEvents report={report} />)
    await screen.getByRole('button', { name: action }).click()
    expect(report.mock.calls.flat()).toEqual(events)
  },
)

it('clears only changed group paths after a deferred bail skip', async () => {
  const pending = promiseWithResolvers<string>()
  const screen = await render(<GroupCleanup pending={pending.promise} />)
  await screen.getByRole('button', { name: 'Edit' }).click()
  await expect
    .element(screen.getByRole('status', { name: 'Pending' }))
    .toHaveTextContent('true')
  await expect
    .element(screen.getByRole('status', { name: 'A' }))
    .toHaveTextContent('A')
  await expect
    .element(screen.getByRole('status', { name: 'B' }))
    .toHaveTextContent('B')
  pending.resolve('invalid')
  await expect
    .element(screen.getByRole('status', { name: 'A' }))
    .toBeEmptyDOMElement()
  await expect
    .element(screen.getByRole('status', { name: 'B' }))
    .toBeEmptyDOMElement()
  await expect
    .element(screen.getByRole('status', { name: 'C' }))
    .toHaveTextContent('C')
})

it('finishes each listener pass and limits changes independently of blurs', async ({
  onTestFinished,
}) => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  onTestFinished(() => warn.mockRestore())
  const report = vi.fn()
  const screen = await render(<ListenerPasses report={report} />)
  await screen.getByRole('button', { name: 'Edit' }).click()
  expect(warn).toHaveBeenCalledExactlyOnceWith(
    expect.stringContaining('five passes'),
  )
  expect(report.mock.calls.flat()).toEqual([
    'change 1',
    'after 2',
    'change 2',
    'after 3',
    'blur',
    'change 3',
    'after 4',
    'change 4',
    'after 5',
    'blur',
    'change 5',
    'after 6',
    'blur',
    'validate 6',
  ])
})

it('keeps field errors while pending form validation cleans the root', async () => {
  const report = vi.fn()
  const screen = await render(<ScopedReset report={report} />)
  await screen.getByRole('button', { name: 'Reset field' }).click()
  expect(report).toHaveBeenCalledExactlyOnceWith('form original')
  await expect
    .element(screen.getByRole('status', { name: 'Errors' }))
    .toHaveTextContent('Keep')
  await expect
    .element(screen.getByRole('status', { name: 'Root' }))
    .toBeEmptyDOMElement()
})

it('replaces cancelled group work and coalesces external reset watches', async () => {
  const report = vi.fn()
  const screen = await render(<ScopedReset report={report} />)
  await screen.getByRole('button', { name: 'Reset group' }).click()
  expect(report.mock.calls.flat()).toEqual([
    'reset Bern',
    'external',
    'change fresh',
    'group fresh',
  ])
})

it('restores composed defaults once and drops watches for removed rows', async () => {
  const report = vi.fn()
  const ResetRows = createResetRows(report)
  const screen = await render(<ResetRows />)
  await screen.getByRole('button', { name: 'Shorten' }).click()
  expect(report.mock.calls.flat()).toEqual([
    'default rows',
    'default rows[0]',
    'reset restored',
  ])
  report.mockClear()
  await screen.getByRole('button', { name: 'Change' }).click()
  expect(report).toHaveBeenCalledExactlyOnceWith('change restored')
})

it('publishes synchronous changes together and starts another plan after await', async () => {
  const report = vi.fn()
  const screen = await render(<AsyncWrites report={report} />)
  report.mockClear()
  await screen.getByRole('button', { name: 'Edit' }).click()
  expect(report.mock.calls.flat()).toEqual([
    'validate a 12',
    'state 12',
    'validate b 13',
    'state 13',
  ])
})
