import React from 'react'
import { expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { SubmitMetadataEvents } from './SubmitMetadataEvents'
import { SubmitListenerChanges } from './SubmitListenerChanges'

it.each(['form', 'group'] as const)(
  'passes %s metadata to validators, listeners, and watching listeners',
  async (owner) => {
    const onEvent = vi.fn()
    const screen = await render(<SubmitMetadataEvents onEvent={onEvent} />)
    await screen
      .getByRole('button', { name: `Submit ${owner} default` })
      .click()
    await expect
      .poll(() => onEvent.mock.calls)
      .toContainEqual([`${owner} validator`, 'submit', { intent: 'save' }])
    expect(onEvent).toHaveBeenCalledWith('relative validator', 'submit', {
      intent: 'save',
    })
    expect(onEvent).toHaveBeenCalledWith('full validator', 'submit', {
      intent: 'save',
    })
    expect(onEvent).toHaveBeenCalledWith('relative listener', 'submit', {
      intent: 'save',
    })
    expect(onEvent).toHaveBeenCalledWith('full listener', 'submit', {
      intent: 'save',
    })
    expect(onEvent).toHaveBeenCalledWith('watching listener', 'submit', {
      intent: 'save',
    })
    expect(onEvent).not.toHaveBeenCalledWith(
      `publish ${owner} validator`,
      'submit',
      expect.anything(),
    )
    expect(onEvent).not.toHaveBeenCalledWith(
      'publish listener',
      'submit',
      expect.anything(),
    )
    if (owner === 'form') {
      expect(onEvent).toHaveBeenCalledWith('form listener', 'submit', {
        intent: 'save',
      })
      expect(onEvent).not.toHaveBeenCalledWith(
        'group validator',
        'submit',
        expect.anything(),
      )
    } else {
      expect(onEvent).not.toHaveBeenCalledWith(
        'form listener',
        'submit',
        expect.anything(),
      )
      expect(onEvent).not.toHaveBeenCalledWith(
        'form validator',
        'submit',
        expect.anything(),
      )
    }

    await screen
      .getByRole('button', { name: `Submit ${owner} override` })
      .click()
    await expect
      .poll(() => onEvent.mock.calls)
      .toContainEqual([
        `publish ${owner} validator`,
        'submit',
        { intent: 'publish' },
      ])
    expect(onEvent).toHaveBeenCalledWith('publish listener', 'submit', {
      intent: 'publish',
    })
    expect(onEvent).toHaveBeenCalledWith('relative validator', 'submit', {
      intent: 'publish',
    })
    expect(onEvent).toHaveBeenCalledWith('full validator', 'submit', {
      intent: 'publish',
    })
    expect(onEvent).toHaveBeenCalledWith('watching listener', 'submit', {
      intent: 'publish',
    })
  },
)

it('keeps fresh change, blur, and lifecycle events free of submit metadata', async () => {
  const onEvent = vi.fn()
  const screen = await render(<SubmitListenerChanges onEvent={onEvent} />)
  expect(onEvent).toHaveBeenCalledWith('field validator', 'mount', undefined)
  expect(onEvent).toHaveBeenCalledWith('field listener', 'mount', undefined)
  expect(onEvent).toHaveBeenCalledWith('form listener', 'mount', undefined)
  onEvent.mockClear()

  await screen.getByRole('button', { name: 'Submit', exact: true }).click()
  await expect
    .poll(() => onEvent.mock.calls)
    .toContainEqual(['form validator', 'submit', { intent: 'publish' }])
  expect(onEvent).toHaveBeenCalledWith('field listener', 'submit', {
    intent: 'publish',
  })
  expect(onEvent).toHaveBeenCalledWith('field validator', 'change', undefined)
  expect(onEvent).toHaveBeenCalledWith('field listener', 'change', undefined)
  expect(onEvent).toHaveBeenCalledWith('form validator', 'blur', undefined)
  expect(onEvent).toHaveBeenCalledWith('form listener', 'blur', undefined)
  await expect
    .element(screen.getByRole('textbox', { name: 'Title' }))
    .toHaveValue('Changed during submit')

  await screen.getByRole('button', { name: 'Reset', exact: true }).click()
  expect(onEvent).toHaveBeenCalledWith('form listener', 'reset', undefined)
  expect(onEvent).toHaveBeenCalledWith('field listener', 'reset', undefined)
  await screen.unmount()
  expect(onEvent).toHaveBeenCalledWith('field listener', 'unmount', undefined)
  expect(
    onEvent.mock.calls
      .filter(([, event]) => event !== 'submit')
      .every(([, , meta]) => meta === undefined),
  ).toBe(true)
})
