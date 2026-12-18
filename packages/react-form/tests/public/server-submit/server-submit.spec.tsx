import React from 'react'
import { expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { promiseWithResolvers } from '../../test-utils'
import { createServerSubmit } from '../../../src'
import { Profile, options } from './Profile'
import { NullableSelection, selectionOptions } from './NullableSelection'

const save = createServerSubmit(options, {
  onSubmit: ({ value, createErrorMap }) => {
    const errors = createErrorMap()
    if (value.name === 'Posted') errors.addFieldError('name', 'Taken')
    return errors
  },
})
it('restores the snapshot once and resets to updated defaults', async () => {
  const submit = vi.fn(save)
  const invalid = vi.fn()
  const values = { name: 'Posted' }
  const initial = await save({ value: values, native: true })
  const screen = await render(
    <Profile
      initial={initial}
      submit={submit}
      invalid={invalid}
      completed={vi.fn()}
    />,
  )
  const name = screen.getByLabelText('Name', { exact: true })
  const field = screen.getByLabelText('Field')
  const form = screen.getByLabelText('Form')
  await expect.element(form).toHaveTextContent('1 false false false Mounted')
  await expect
    .element(screen.getByLabelText('Submitted'))
    .toHaveTextContent('true')
  await expect.element(field).toHaveTextContent('true false false Taken')
  await screen.getByText('Refresh').click()
  await expect.element(name).toHaveValue('Posted')
  await expect.element(field).toHaveTextContent('true false false Taken')
  await screen.getByText('Reset').click()
  await expect.element(name).toHaveValue('New')
  await expect.element(form).toHaveTextContent('0 false false true')
  await expect
    .element(screen.getByLabelText('Submitted'))
    .toHaveTextContent('false')
  expect(submit).not.toHaveBeenCalled()
  expect(invalid).not.toHaveBeenCalled()
})

it('ignores unchanged serverState after a hydrated submission', async () => {
  const initial = await save({ value: options.defaultValues, native: true })
  const props = { submit: save, invalid: vi.fn(), completed: vi.fn() }
  const screen = await render(<Profile {...props} initial={initial} />)
  const form = screen.getByLabelText('Form')
  await screen.getByLabelText('Name', { exact: true }).fill('Invalid')
  await screen.getByText('Save').click()
  await expect
    .element(form)
    .toHaveTextContent('2 false true false Invalid Reserved')

  await screen.rerender(<Profile {...props} initial={initial} />)
  await expect
    .element(form)
    .toHaveTextContent('2 false true false Invalid Reserved')

  const next = await save({ value: options.defaultValues })
  await screen.rerender(<Profile {...props} initial={next} />)
  await expect.element(form).toHaveTextContent('3 true true false')
})

it('reruns mount validators after restoration and keeps errors from server-only validators', async () => {
  const values = { name: 'Invalid' }
  const initial = await save({ value: values, native: true })
  const screen = await render(
    <Profile
      initial={initial}
      submit={save}
      invalid={vi.fn()}
      completed={vi.fn()}
    />,
  )
  await expect
    .element(screen.getByLabelText('Form'))
    .toHaveTextContent('1 false false false Check spelling Reserved')
})

it('restores success without values and treats ordinary success flags as application data', async () => {
  const saveWithoutSnapshot = createServerSubmit(options, {
    getValuesToRestore: () => undefined,
    onSubmit: () => undefined,
  })
  const screen = await render(
    <Profile
      initial={await saveWithoutSnapshot({
        value: { name: 'Saved' },
        native: true,
      })}
      submit={async () => ({ success: false })}
      invalid={vi.fn()}
      completed={vi.fn()}
    />,
  )
  const form = screen.getByLabelText('Form')
  await expect.element(form).toHaveTextContent('1 true false true')
  await expect
    .element(screen.getByLabelText('Field'))
    .toHaveTextContent('true false true')
  await screen.getByText('Save').click()
  await expect.element(form).toHaveTextContent('2 true false true')
})

it('clears a restored success on reset even while the result remains supplied', async () => {
  const screen = await render(
    <Profile
      initial={await save({ value: { name: 'Saved' }, native: true })}
      submit={save}
      invalid={vi.fn()}
      completed={vi.fn()}
    />,
  )
  const form = screen.getByLabelText('Form')
  const name = screen.getByLabelText('Name', { exact: true })
  await expect.element(name).toHaveValue('Saved')
  await expect.element(form).toHaveTextContent('1 true false false')
  await expect
    .element(screen.getByLabelText('Submitted'))
    .toHaveTextContent('true')
  await screen.getByText('Keep status').click()
  await expect.element(name).toHaveValue('Default')
  await expect.element(form).toHaveTextContent('0 true false true')
  await expect
    .element(screen.getByLabelText('Submitted'))
    .toHaveTextContent('true')
  await screen.getByText('Reset').click()
  await expect.element(name).toHaveValue('Default')
  await expect.element(form).toHaveTextContent('0 false false true')
  await expect
    .element(screen.getByLabelText('Submitted'))
    .toHaveTextContent('false')
})

it('clears previous callback errors when server validation skips the callback', async () => {
  const invalid = vi.fn(),
    completed = vi.fn()
  const submit = vi
    .fn(save)
    .mockResolvedValueOnce(await save({ value: { name: 'Posted' } }))
    .mockResolvedValueOnce(await save({ value: { name: 'Invalid' } }))
  const screen = await render(
    <Profile submit={submit} invalid={invalid} completed={completed} />,
  )
  const button = screen.getByText('Save')
  await button.click()
  await expect
    .element(screen.getByLabelText('Field'))
    .toHaveTextContent('true false true Taken')
  await button.click()
  await expect
    .element(screen.getByLabelText('Form'))
    .toHaveTextContent('2 false false true Invalid Reserved')
  await expect
    .element(screen.getByLabelText('Field'))
    .toHaveTextContent('true false true')
  await button.click()
  await expect
    .element(screen.getByLabelText('Form'))
    .toHaveTextContent('3 true false true')
  await expect
    .element(screen.getByLabelText('Field'))
    .toHaveTextContent('true false true')
  expect(invalid.mock.calls).toEqual([
    ['validation onSubmit'],
    ['validation validators'],
  ])
  expect(completed.mock.calls).toMatchObject([
    [[{ fields: { name: [{ message: 'Taken' }] } }]],
    [[{ message: 'Invalid' }, { message: 'Reserved' }]],
    [[]],
  ])
})
it.each(['Edit', 'Reset'])(
  'keeps late errors off the field after %s',
  async (action) => {
    const invalid = vi.fn(),
      completed = vi.fn()
    const pending = promiseWithResolvers<void>()
    const submit = vi.fn(async () => {
      await pending.promise
      return {
        ...(await save({ value: { name: 'Posted' } })),
        values: { name: 'Overwrite' },
      }
    })
    const screen = await render(
      <Profile submit={submit} invalid={invalid} completed={completed} />,
    )
    await screen.getByText('Save').click()
    await expect.poll(() => submit.mock.calls.length).toBe(1)
    const name = screen.getByLabelText('Name', { exact: true })
    if (action === 'Edit') await name.fill('Edited')
    else await screen.getByText('Reset').click()
    pending.resolve()
    await expect.poll(() => completed.mock.calls.length).toBe(1)
    expect(completed).toHaveBeenCalledWith([
      expect.objectContaining({ fields: { name: [{ message: 'Taken' }] } }),
    ])
    expect(invalid).toHaveBeenCalledWith('validation onSubmit')
    await expect
      .element(name)
      .toHaveValue(action === 'Edit' ? 'Edited' : 'Default')
    await expect
      .element(screen.getByLabelText('Field'))
      .toHaveTextContent(
        action === 'Edit' ? 'true true false' : 'false false true',
      )
  },
)

it.each(['native', 'hydrated'])(
  'uses the saved name as the new default after a %s submission',
  async (path) => {
    const submit = createServerSubmit(options, {
      onSubmit: ({ value, reset }) =>
        reset({ name: value.name.trim() }, { keepSubmitStatus: true }),
    })
    const value = { name: ' Tony ' }
    const initial =
      path === 'native' ? await submit({ value, native: true }) : undefined
    const screen = await render(
      <Profile
        initial={initial}
        submit={submit}
        invalid={vi.fn()}
        completed={vi.fn()}
      />,
    )
    const name = screen.getByLabelText('Name', { exact: true })
    if (!initial) {
      await name.fill(value.name)
      await screen.getByText('Save').click()
    }
    await expect.element(name).toHaveValue('Tony')
    await expect
      .element(screen.getByLabelText('Form'))
      .toHaveTextContent('0 true false true')
    await expect
      .element(screen.getByLabelText('Submitted'))
      .toHaveTextContent('true')
    await expect
      .element(screen.getByLabelText('Field'))
      .toHaveTextContent('false false true')
    await name.fill('Edited')
    await screen.getByText('Reset').click()
    await expect.element(name).toHaveValue('Tony')
  },
)

it.each(['native', 'hydrated'])(
  'combines resets without reattaching a detached %s submission',
  async (path) => {
    const submit = createServerSubmit(options, {
      onSubmit: ({ reset, createValidationError }) => {
        reset({ name: 'Tony' }, { keepSubmissionAttempts: true })
        reset(
          { name: 'Anthony' },
          {
            updateDefaultValues: false,
            keepSubmitStatus: true,
            keepSubmissionAttempts: true,
          },
        )
        return createValidationError('Rejected')
      },
    })
    const initial =
      path === 'native'
        ? await submit({ value: options.defaultValues, native: true })
        : undefined
    const completed = vi.fn()
    const screen = await render(
      <Profile
        initial={initial}
        submit={submit}
        invalid={vi.fn()}
        completed={completed}
      />,
    )
    if (!initial) {
      await screen.getByText('Save').click()
      await expect
        .poll(() => completed.mock.calls)
        .toMatchObject([[[{ message: 'Rejected' }]]])
    }
    const name = screen.getByLabelText('Name', { exact: true })
    await expect.element(name).toHaveValue('Anthony')
    await expect
      .element(screen.getByLabelText('Form'))
      .toHaveTextContent('1 false false false')
    await expect
      .element(screen.getByLabelText('Submitted'))
      .toHaveTextContent('false')
    await expect
      .element(screen.getByLabelText('Field'))
      .toHaveTextContent('true false false')
    await screen.getByText('Reset').click()
    await expect.element(name).toHaveValue('Tony')
  },
)

it('ignores stale field errors after a hydrated server reset', async () => {
  const submit = createServerSubmit(options, {
    onSubmit: ({ reset, createValidationError }) => {
      reset(
        { name: 'Changed' },
        { keepSubmitStatus: true, updateDefaultValues: false },
      )
      return createValidationError({
        form: 'Rejected',
        fields: { name: 'Taken' },
      })
    },
  })
  const screen = await render(
    <Profile submit={submit} invalid={vi.fn()} completed={vi.fn()} />,
  )
  await screen.getByText('Save').click()
  await expect
    .element(screen.getByLabelText('Form'))
    .toHaveTextContent('0 false false false Rejected')
  await expect
    .element(screen.getByLabelText('Submitted'))
    .toHaveTextContent('true')
  await expect
    .element(screen.getByLabelText('Field'))
    .toHaveTextContent('false false false')
})

it.each(['Edit', 'Reset'])(
  'applies a late server reset only while attached after %s',
  async (action) => {
    const pending = promiseWithResolvers<void>()
    const completed = vi.fn()
    const submit = createServerSubmit(options, {
      onSubmit: async ({ reset }) => {
        await pending.promise
        reset({ name: 'Saved' })
      },
    })
    const screen = await render(
      <Profile submit={submit} invalid={vi.fn()} completed={completed} />,
    )
    const name = screen.getByLabelText('Name', { exact: true })
    await screen.getByText('Save').click()
    if (action === 'Edit') await name.fill('Edited')
    else await screen.getByText('Reset').click()
    pending.resolve()
    await expect.poll(() => completed.mock.calls.length).toBe(1)
    await expect
      .element(name)
      .toHaveValue(action === 'Edit' ? 'Saved' : 'Default')
  },
)

it.each([
  { updateDefaultValues: true, expected: '[null,null]' },
  { updateDefaultValues: false, expected: '[null,"Default"]' },
])(
  'restores a null server reset with updateDefaultValues=$updateDefaultValues',
  async ({ updateDefaultValues, expected }) => {
    const save = createServerSubmit(selectionOptions, {
      onSubmit: ({ reset }) => reset(null, { updateDefaultValues }),
    })
    const initial = await save({ value: 'Selected', native: true })
    const screen = await render(<NullableSelection serverState={initial} />)

    await expect.element(screen.getByRole('status')).toHaveTextContent(expected)
  },
)

it('applies a null server reset to a running form while keeping defaults', async () => {
  const save = createServerSubmit(selectionOptions, {
    onSubmit: ({ reset }) => reset(null, { updateDefaultValues: false }),
  })
  const screen = await render(<NullableSelection />)
  const result = await save({ value: 'Selected' })
  await screen.rerender(<NullableSelection serverState={result} />)

  await expect
    .element(screen.getByRole('status'))
    .toHaveTextContent('[null,"Default"]')
})
