import React from 'react'
import { expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { promiseWithResolvers } from '../../test-utils'
import { ResetAfterSave } from './ResetAfterSave'

it.each([
  {
    keepSubmitStatus: false,
    keepSubmissionAttempts: false,
    pending: 'Idle no outcome 0',
    settled: 'Idle no outcome 0',
    field: 'Untouched pristine',
  },
  {
    keepSubmitStatus: true,
    keepSubmissionAttempts: false,
    pending: 'Pending no outcome 0',
    settled: 'Idle saved 0',
    field: 'Untouched pristine',
  },
  {
    keepSubmitStatus: false,
    keepSubmissionAttempts: true,
    pending: 'Idle no outcome 1',
    settled: 'Idle no outcome 1',
    field: 'Touched pristine',
  },
  {
    keepSubmitStatus: true,
    keepSubmissionAttempts: true,
    pending: 'Pending no outcome 1',
    settled: 'Idle saved 1',
    field: 'Touched pristine',
  },
])(
  'resets inside onSubmit with keepSubmitStatus=$keepSubmitStatus and keepSubmissionAttempts=$keepSubmissionAttempts',
  async ({
    keepSubmitStatus,
    keepSubmissionAttempts,
    pending,
    settled,
    field,
  }) => {
    const saved = promiseWithResolvers()
    const finish = vi.fn((_signal: AbortSignal) => saved.promise)
    const screen = await render(
      <ResetAfterSave
        options={{ keepSubmitStatus, keepSubmissionAttempts }}
        finish={finish}
      />,
    )
    const name = screen.getByLabelText('Name', { exact: true })
    const status = screen.getByLabelText('Save status')
    await expect.element(status).toHaveTextContent('Idle no outcome 0')
    await name.fill(' Ada ')
    await screen.getByText('Save', { exact: true }).click()
    await expect.element(name).toHaveValue('Ada')
    await expect
      .element(screen.getByLabelText('Field state'))
      .toHaveTextContent(field)
    await expect.element(status).toHaveTextContent(pending)
    expect(finish.mock.calls[0]![0].aborted).toBe(!keepSubmitStatus)
    saved.resolve()
    await expect.element(status).toHaveTextContent(settled)
    await name.fill('Edited')
    await screen.getByText('Reset').click()
    await expect.element(name).toHaveValue('Ada')
    await expect.element(status).toHaveTextContent('Idle no outcome 0')
  },
)

it('keeps the original defaults when saving without updating them', async () => {
  const screen = await render(
    <ResetAfterSave
      options={{ keepSubmitStatus: true, updateDefaultValues: false }}
      finish={async () => {}}
    />,
  )
  const name = screen.getByLabelText('Name', { exact: true })
  await name.fill('Ada')
  await screen.getByText('Save', { exact: true }).click()
  await expect
    .element(screen.getByLabelText('Save status'))
    .toHaveTextContent('Idle saved 0')
  await expect.element(name).toHaveValue('Ada')
  await screen.getByText('Reset').click()
  await expect.element(name).toHaveValue('Original')
})
