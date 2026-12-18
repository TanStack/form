import React from 'react'
import { expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { createServerSubmit } from '../../../src'
import { ActionProfile, actionOptions } from './ActionProfile'
import { Profile, options } from './Profile'

const save = createServerSubmit(actionOptions, {
  getValuesToRestore: () => ({ name: '' }),
  onSubmit: ({ value, createValidationError }) => {
    if (value.name === 'Taken') return createValidationError('Taken')
    return undefined
  },
})

it('counts distinct results once and keeps edits and independent client errors', async () => {
  const onEvent = vi.fn()
  const screen = await render(<ActionProfile onEvent={onEvent} />)
  const name = screen.getByLabelText('Name')
  const status = screen.getByRole('status')
  await name.fill('Editing')
  await expect
    .element(status)
    .toHaveTextContent('0 false false false true true Client')
  const invalid = { value: { name: 'Invalid' }, native: true }
  const first = await save(invalid)
  await screen.rerender(<ActionProfile onEvent={onEvent} serverState={first} />)
  await expect.element(name).toHaveValue('Editing')
  await expect
    .element(status)
    .toHaveTextContent('1 true false false true false Invalid Client')
  await screen.rerender(<ActionProfile onEvent={onEvent} serverState={null} />)
  await screen.rerender(
    <ActionProfile onEvent={onEvent} serverState={structuredClone(first)} />,
  )
  await expect
    .element(status)
    .toHaveTextContent('1 true false false true false Invalid Client')
  await screen.rerender(
    <ActionProfile onEvent={onEvent} serverState={await save(invalid)} />,
  )
  await expect
    .element(status)
    .toHaveTextContent('2 true false false true false Invalid Client')
  await screen.rerender(
    <ActionProfile
      onEvent={onEvent}
      serverState={await save({ value: { name: 'Taken' } })}
    />,
  )
  await expect
    .element(status)
    .toHaveTextContent('3 true false false true false Client Taken')
  await screen.rerender(
    <ActionProfile onEvent={onEvent} serverState={await save(invalid)} />,
  )
  await expect
    .element(status)
    .toHaveTextContent('4 true false false true false Invalid Client')
  await screen.rerender(
    <ActionProfile
      onEvent={onEvent}
      serverState={await save({ value: { name: 'Valid' } })}
    />,
  )
  await expect
    .element(status)
    .toHaveTextContent('5 true true false true false Client')
  expect(onEvent).not.toHaveBeenCalled()
})

it('applies a new result after local reset and skips a hydrated result passed back as state', async () => {
  const submit = createServerSubmit(options, {
    onSubmit: ({ createValidationError }) =>
      createValidationError({ fields: { name: 'Taken' } }),
  })
  const result = await submit({ value: options.defaultValues })
  const props = {
    submit: vi.fn(async () => result),
    invalid: vi.fn(),
    completed: vi.fn(),
  }
  const screen = await render(<Profile {...props} />)
  const form = screen.getByLabelText('Form')
  await screen.getByText('Save').click()
  await expect
    .element(screen.getByLabelText('Field'))
    .toHaveTextContent('true false true Taken')
  await screen.rerender(
    <Profile {...props} initial={structuredClone(result)} />,
  )
  await expect.element(form).toHaveTextContent('1 false false true')
  const failed = await submit({ value: { name: 'Invalid' } })
  await screen.rerender(<Profile {...props} initial={failed} />)
  await expect
    .element(form)
    .toHaveTextContent('2 false false true Invalid Reserved')
  await expect
    .element(screen.getByLabelText('Field'))
    .toHaveTextContent('true false true')
  await screen.getByText('Reset').click()
  await screen.rerender(<Profile {...props} />)
  await screen.rerender(
    <Profile {...props} initial={structuredClone(failed)} />,
  )
  await expect.element(form).toHaveTextContent('0 false false true')
  await screen.rerender(
    <Profile
      {...props}
      initial={await submit({ value: { name: 'Invalid' } })}
    />,
  )
  await expect
    .element(form)
    .toHaveTextContent('1 false false true Invalid Reserved')
  expect(props.submit).toHaveBeenCalledTimes(1)
  expect(props.invalid).toHaveBeenCalledTimes(1)
})

it('applies resets after changed defaults and honors both keep flags independently', async () => {
  const onEvent = vi.fn()
  const screen = await render(<ActionProfile onEvent={onEvent} />)
  const name = screen.getByLabelText('Name')
  const status = screen.getByRole('status')
  const reset = createServerSubmit(actionOptions, {
    onSubmit: ({ reset, createValidationError }) => {
      reset(undefined, {
        keepSubmissionAttempts: true,
        keepSubmitStatus: false,
      })
      return createValidationError('Discarded')
    },
  })
  const request = { value: actionOptions.defaultValues }
  await screen.rerender(
    <ActionProfile
      onEvent={onEvent}
      defaults="New"
      serverState={await reset(request)}
    />,
  )
  await expect.element(name).toHaveValue('New')
  await expect
    .element(status)
    .toHaveTextContent('1 false false false false false')
  expect(onEvent).toHaveBeenCalledWith('field reset')
  expect(onEvent).toHaveBeenCalledWith('reset')
  const replace = createServerSubmit(actionOptions, {
    onSubmit: ({ reset }) =>
      reset(
        { name: 'Server' },
        { keepSubmissionAttempts: false, keepSubmitStatus: true },
      ),
  })
  await screen.rerender(
    <ActionProfile
      onEvent={onEvent}
      defaults="Later"
      serverState={await replace(request)}
    />,
  )
  await expect.element(name).toHaveValue('Server')
  await expect
    .element(status)
    .toHaveTextContent('0 true true false false false')
  const temporary = createServerSubmit(actionOptions, {
    onSubmit: ({ reset }) =>
      reset({ name: 'Temporary' }, { updateDefaultValues: false }),
  })
  await screen.rerender(
    <ActionProfile
      onEvent={onEvent}
      defaults="Later"
      serverState={await temporary(request)}
    />,
  )
  await expect.element(name).toHaveValue('Temporary')
  await screen.getByText('Reset').click()
  await expect.element(name).toHaveValue('Server')
})
