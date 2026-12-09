import React from 'react'
import { expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { promiseWithResolvers } from '../../test-utils'
import { SubmitMetadataForm } from './SubmitMetadataForm'

it.each(['form', 'group'] as const)(
  'selects defaults and attempt overrides for %s submissions',
  async (owner) => {
    const submit = vi.fn(() => null)
    const screen = await render(
      <SubmitMetadataForm initialMeta={{ intent: 'save' }} submit={submit} />,
    )

    await screen
      .getByRole('button', { name: `Submit ${owner} default`, exact: true })
      .click()
    await expect
      .poll(() => submit.mock.calls)
      .toEqual([[owner, { intent: 'save' }]])
    await screen
      .getByRole('button', { name: `Submit ${owner} override` })
      .click()
    await screen
      .getByRole('button', { name: `Submit ${owner} undefined` })
      .click()
    await expect
      .poll(() => submit.mock.calls)
      .toEqual([
        [owner, { intent: 'save' }],
        [owner, { intent: 'publish' }],
        [owner, { intent: 'save' }],
      ])

    await screen.getByRole('button', { name: `Submit ${owner} null` }).click()
    await screen.getByRole('button', { name: `Submit ${owner} false` }).click()
    await screen.getByRole('button', { name: `Submit ${owner} zero` }).click()
    await expect
      .poll(() => submit.mock.calls.slice(3))
      .toEqual([
        [owner, null],
        [owner, false],
        [owner, 0],
      ])
  },
)

it.each(['form', 'group'] as const)(
  'uses undefined for %s submissions without a default',
  async (owner) => {
    const submit = vi.fn(() => null)
    const screen = await render(<SubmitMetadataForm submit={submit} />)

    await screen
      .getByRole('button', { name: `Submit ${owner} default`, exact: true })
      .click()
    await screen
      .getByRole('button', { name: `Submit ${owner} override` })
      .click()
    await screen
      .getByRole('button', { name: `Submit ${owner} default`, exact: true })
      .click()
    await screen.getByRole('button', { name: 'Change default' }).click()
    await screen
      .getByRole('button', { name: `Submit ${owner} default`, exact: true })
      .click()
    await expect
      .poll(() => submit.mock.calls)
      .toEqual([
        [owner, undefined],
        [owner, { intent: 'publish' }],
        [owner, undefined],
        [owner, { intent: 'publish' }],
      ])
  },
)

it.each(['form', 'group'] as const)(
  'captures %s metadata before asynchronous validation and option updates',
  async (owner) => {
    const validation = promiseWithResolvers<string | null>()
    const validate = vi.fn(() => validation.promise)
    const submit = vi.fn(() => null)
    const onValidated = vi.fn()
    const screen = await render(
      <SubmitMetadataForm
        initialMeta={{ intent: 'save' }}
        validate={validate}
        onValidated={onValidated}
        submit={submit}
      />,
    )

    await screen
      .getByRole('button', { name: `Submit ${owner} default`, exact: true })
      .click()
    await expect.poll(() => validate.mock.calls.length).toBe(1)
    await screen.getByRole('button', { name: 'Change default' }).click()
    validation.resolve(null)
    await expect
      .poll(() => submit.mock.calls)
      .toEqual([[owner, { intent: 'save' }]])
    await screen
      .getByRole('button', { name: `Submit ${owner} default`, exact: true })
      .click()
    await expect
      .poll(() => submit.mock.calls)
      .toEqual([
        [owner, { intent: 'save' }],
        [owner, { intent: 'publish' }],
      ])
    expect(onValidated.mock.calls).toEqual([
      [owner, { intent: 'save' }],
      [owner, { intent: 'publish' }],
    ])
  },
)

it.each(['form', 'group'] as const)(
  'provides captured %s metadata when validation fails',
  async (owner) => {
    const submit = vi.fn(() => null)
    const onInvalid = vi.fn()
    const screen = await render(
      <SubmitMetadataForm
        initialMeta={{ intent: 'save' }}
        submit={submit}
        onInvalid={onInvalid}
        validate={() => 'Invalid'}
      />,
    )
    await screen
      .getByRole('button', { name: `Submit ${owner} override` })
      .click()
    await expect
      .poll(() => onInvalid.mock.calls)
      .toEqual([
        [
          owner,
          expect.objectContaining({
            submitMeta: { intent: 'publish' },
            source: 'validators',
            reason: 'validation',
          }),
        ],
      ])
    expect(submit).not.toHaveBeenCalled()
  },
)

it.each(['form', 'group'] as const)(
  'keeps %s metadata separate for replaced callbacks and independent groups',
  async (owner) => {
    const first = promiseWithResolvers<string | null>()
    const second = promiseWithResolvers<string | null>()
    const submit = vi
      .fn()
      .mockReturnValueOnce(first.promise)
      .mockReturnValueOnce(second.promise)
      .mockReturnValue(null)
    const onInvalid = vi.fn()
    const screen = await render(
      <SubmitMetadataForm
        initialMeta={{ intent: 'save' }}
        submit={submit}
        onInvalid={onInvalid}
      />,
    )

    await screen
      .getByRole('button', { name: `Submit ${owner} default`, exact: true })
      .click()
    await expect.poll(() => submit.mock.calls.length).toBe(1)
    await screen
      .getByRole('button', { name: `Submit ${owner} override` })
      .click()
    await expect.poll(() => submit.mock.calls.length).toBe(2)
    await screen.getByRole('button', { name: 'Submit other group' }).click()
    await expect
      .poll(() => submit.mock.calls)
      .toEqual([
        [owner, { intent: 'save' }],
        [owner, { intent: 'publish' }],
        ['other group', null],
      ])
    first.resolve('Old failure')
    await expect
      .poll(() => onInvalid.mock.calls)
      .toEqual([
        [
          owner,
          expect.objectContaining({
            submitMeta: { intent: 'save' },
            reason: 'validation',
            source: 'onSubmit',
          }),
        ],
      ])
    if (owner === 'group') {
      await expect
        .element(screen.getByRole('status', { name: 'Group pending' }))
        .toHaveTextContent('true')
    }
    second.reject(new Error('New failure'))
    await expect
      .poll(() => onInvalid.mock.calls[1])
      .toEqual([
        owner,
        expect.objectContaining({
          submitMeta: { intent: 'publish' },
          reason: 'exception',
          source: 'onSubmit',
        }),
      ])
    await expect
      .element(screen.getByRole('status', { name: 'Submission result' }))
      .toHaveTextContent('New failure')
  },
)

it.each(['form', 'group'] as const)(
  'keeps deferred %s and field validation metadata separate from another group attempt',
  async (owner) => {
    const validation = promiseWithResolvers<string | null>()
    const validateField = vi.fn(() => validation.promise)
    const onValidated = vi.fn()
    const onFieldValidated = vi.fn()
    const submit = vi.fn(() => null)
    const screen = await render(
      <SubmitMetadataForm
        initialMeta={{ intent: 'save' }}
        validateField={validateField}
        onFieldValidated={onFieldValidated}
        onValidated={onValidated}
        submit={submit}
      />,
    )
    await screen
      .getByRole('button', { name: `Submit ${owner} default`, exact: true })
      .click()
    await expect.poll(() => validateField.mock.calls.length).toBe(1)
    await screen.getByRole('button', { name: 'Change default' }).click()
    await screen.getByRole('button', { name: 'Submit other group' }).click()
    await expect
      .poll(() => onValidated.mock.calls)
      .toEqual([['other group', null]])
    expect(onFieldValidated).not.toHaveBeenCalled()
    validation.resolve(null)
    await expect
      .poll(() => submit.mock.calls)
      .toContainEqual([owner, { intent: 'save' }])
    expect(onFieldValidated).toHaveBeenCalledWith({ intent: 'save' })
    expect(onValidated).toHaveBeenCalledWith(owner, { intent: 'save' })
  },
)
