import React from 'react'
import { describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { z } from 'zod'
import { FormSchemaSubmission, GroupSchemaSubmission } from './SchemaSubmission'
import { ParsedGroupOutputs, ParsedOutputs } from './ParsedOutputs'
import { FieldParsedValue, FieldSchemaParsing } from './FieldSchemaParsing'
import { MountSchemaParsing, ParsingInput } from './ParsingInput'
import type { StandardSchemaV1 } from '../../../src'

type Schema = StandardSchemaV1<{ name: string }, unknown>

// Exercise promise-like runtime results beyond the protocol's Promise type.
function schemaReturning(validate: () => unknown): Schema {
  return {
    '~standard': {
      version: 1,
      vendor: 'test',
      validate: () => validate() as ReturnType<Schema['~standard']['validate']>,
    },
  }
}

describe.each([
  { owner: 'form', Component: FormSchemaSubmission },
  { owner: 'group', Component: GroupSchemaSubmission },
])('$owner schema submission', ({ Component }) => {
  it('groups repeated field issues and keeps empty or unusable paths on the owner', async () => {
    const onParsed = vi.fn()
    const nameIssue = { message: 'Name is required', path: ['name'] }
    const otherNameIssue = {
      message: 'Name is too short',
      path: [{ key: 'name' }],
    }
    const formIssues = [
      { message: 'Check the form' },
      { message: 'Empty path', path: [] },
      { message: 'Only empty segments', path: ['', { key: '' }] },
      { message: 'Unsupported key', path: [{ key: Symbol('key') }] },
    ]
    const screen = await render(
      <Component
        onParsed={onParsed}
        schema={schemaReturning(() => ({
          issues: [
            nameIssue,
            formIssues[0],
            otherNameIssue,
            ...formIssues.slice(1),
          ],
        }))}
      />,
    )
    await screen.getByRole('button', { name: 'Submit' }).click()
    await expect
      .poll(() => onParsed.mock.calls)
      .toMatchObject([
        [
          {
            success: false,
            errors: {
              form: formIssues,
              fields: { name: [nameIssue, otherNameIssue] },
            },
          },
        ],
      ])
    await expect
      .element(screen.getByRole('status', { name: 'Owner errors' }))
      .toHaveTextContent(JSON.stringify(formIssues))
    await expect
      .element(screen.getByRole('status', { name: 'Name errors' }))
      .toHaveTextContent(JSON.stringify([nameIssue, otherNameIssue]))
  })

  it('treats an empty schema issue map as no reported validation errors', async () => {
    const onParsed = vi.fn()
    const screen = await render(
      <Component
        onParsed={onParsed}
        schema={schemaReturning(() => ({ issues: [] }))}
      />,
    )
    await screen.getByRole('button', { name: 'Submit' }).click()
    await expect
      .poll(() => onParsed.mock.calls)
      .toMatchObject([[{ success: false, errors: { form: [], fields: {} } }]])
    await expect
      .element(screen.getByRole('status', { name: 'Successful' }))
      .toHaveTextContent('true')
    await expect
      .element(screen.getByRole('status', { name: 'Owner errors' }))
      .toHaveTextContent('[]')
    await expect
      .element(screen.getByRole('status', { name: 'Name errors' }))
      .toHaveTextContent('[]')
  })

  it.each([false, true])(
    'returns editable errors with the submission marker (async: %s)',
    async (async) => {
      const screen = await render(
        <Component
          async={async}
          editErrors
          schema={schemaReturning(() => ({
            issues: [{ message: 'Invalid name', path: ['name'] }],
          }))}
        />,
      )
      await screen.getByRole('button', { name: 'Submit' }).click()
      await expect
        .element(screen.getByRole('status', { name: 'Owner errors' }))
        .toHaveTextContent('[{"message":"Check details"}]')
      await expect
        .element(screen.getByRole('status', { name: 'Name errors' }))
        .toHaveTextContent(
          '[{"message":"Invalid name","path":["name"]},{"message":"Added error"}]',
        )
      await expect
        .element(screen.getByRole('status', { name: 'Successful' }))
        .toHaveTextContent('false')
    },
  )

  it('does not report inspected errors until they are returned', async () => {
    const onParsed = vi.fn()
    const screen = await render(
      <Component
        report={false}
        onParsed={onParsed}
        schema={schemaReturning(() => ({
          issues: [{ message: 'Invalid name', path: ['name'] }],
        }))}
      />,
    )
    await screen.getByRole('button', { name: 'Submit' }).click()
    await expect
      .poll(() => onParsed.mock.calls)
      .toMatchObject([
        [
          {
            success: false,
            errors: { fields: { name: [{ message: 'Invalid name' }] } },
          },
        ],
      ])
    await expect
      .element(screen.getByRole('status', { name: 'Successful' }))
      .toHaveTextContent('true')
    await expect
      .element(screen.getByRole('status', { name: 'Owner errors' }))
      .toHaveTextContent('[]')
    await expect
      .element(screen.getByRole('status', { name: 'Name errors' }))
      .toHaveTextContent('[]')
  })

  it.each([false, true])(
    'parses captured submission values after fields change (async: %s)',
    async (async) => {
      const onStart = vi.fn()
      const onParsed = vi.fn()
      let resume!: () => void
      const beforeParse = new Promise<void>((resolve) => {
        resume = resolve
      })
      const screen = await render(
        <Component
          async={async}
          onStart={onStart}
          beforeParse={beforeParse}
          onParsed={onParsed}
          schema={z
            .object({ name: z.string() })
            .transform(({ name }) => name.trim())}
        />,
      )
      await screen.getByRole('button', { name: 'Submit' }).click()
      await expect.poll(() => onStart.mock.calls.length).toBeGreaterThan(0)
      await screen.getByRole('textbox', { name: 'Name' }).fill('Bob')
      resume()
      await expect
        .poll(() => onParsed.mock.calls)
        .toEqual([[{ success: true, value: 'Alice' }]])
      await expect
        .element(screen.getByRole('textbox', { name: 'Name' }))
        .toHaveValue('Bob')
      await expect
        .element(screen.getByRole('status', { name: 'Successful' }))
        .toHaveTextContent('true')
    },
  )
})

describe('schema execution', () => {
  it.each([
    { kind: 'promise', result: Promise.resolve({ value: 5 }) },
    {
      kind: 'object thenable',
      result: {
        then: (resolve: (value: unknown) => void) => resolve({ value: 5 }),
      },
    },
    {
      kind: 'function thenable',
      result: Object.assign(() => {}, {
        then: (resolve: (value: unknown) => void) => resolve({ value: 5 }),
      }),
    },
  ])('rejects a $kind in the synchronous helper', async ({ result }) => {
    const onInvalid = vi.fn()
    const screen = await render(
      <FormSchemaSubmission
        schema={schemaReturning(() => result)}
        onInvalid={onInvalid}
      />,
    )
    await screen.getByRole('button', { name: 'Submit' }).click()
    await expect
      .poll(() => onInvalid.mock.calls)
      .toEqual([
        [
          'exception',
          expect.objectContaining({
            message: expect.stringContaining('parseWithSchemaAsync'),
          }),
        ],
      ])
    await expect
      .element(screen.getByRole('status', { name: 'Owner errors' }))
      .toHaveTextContent('[]')
  })

  it.each([
    { kind: 'synchronous result', result: { value: 5 } },
    { kind: 'promise', result: Promise.resolve({ value: 5 }) },
    {
      kind: 'object thenable',
      result: {
        then: (resolve: (value: unknown) => void) => resolve({ value: 5 }),
      },
    },
    {
      kind: 'function thenable',
      result: Object.assign(() => {}, {
        then: (resolve: (value: unknown) => void) => resolve({ value: 5 }),
      }),
    },
  ])('assimilates a $kind with the asynchronous helper', async ({ result }) => {
    const onParsed = vi.fn()
    const onHelperReturn = vi.fn()
    const screen = await render(
      <FormSchemaSubmission
        async
        schema={schemaReturning(() => result)}
        onParsed={onParsed}
        onHelperReturn={onHelperReturn}
      />,
    )
    await screen.getByRole('button', { name: 'Submit' }).click()
    await expect
      .poll(() => onParsed.mock.calls)
      .toEqual([[{ success: true, value: 5 }]])
    expect(onHelperReturn).toHaveBeenCalledWith(expect.any(Promise))
  })

  it.each([
    { async: false, kind: 'throw' },
    { async: true, kind: 'throw' },
    { async: true, kind: 'rejection' },
  ])('preserves a schema $kind (async: $async)', async ({ async, kind }) => {
    const error = new Error('Schema failed')
    const onInvalid = vi.fn()
    const onHelperReturn = vi.fn()
    const screen = await render(
      <FormSchemaSubmission
        async={async}
        schema={schemaReturning(() => {
          if (kind === 'rejection') return Promise.reject(error)
          throw error
        })}
        onInvalid={onInvalid}
        onHelperReturn={onHelperReturn}
      />,
    )
    await screen.getByRole('button', { name: 'Submit' }).click()
    await expect
      .poll(() => onInvalid.mock.calls)
      .toEqual([['exception', error]])
    if (async) expect(onHelperReturn).toHaveBeenCalledWith(expect.any(Promise))
    await expect
      .element(screen.getByRole('status', { name: 'Owner errors' }))
      .toHaveTextContent('[]')
  })
})

describe('parsed validator values', () => {
  it.each([
    { owner: 'form', Component: ParsedOutputs },
    { owner: 'group', Component: ParsedGroupOutputs },
  ])(
    'keeps parsed $owner output local until createOutput is returned',
    async ({ Component }) => {
      const screen = await render(<Component />)
      await screen.getByRole('button', { name: 'Submit' }).click()
      await expect
        .element(screen.getByRole('status', { name: 'Validator outputs' }))
        .toHaveTextContent('[3,null,null]')
      await expect
        .element(screen.getByRole('status', { name: 'Name value' }))
        .toHaveTextContent('" Alice "')
    },
  )

  it.each([false, true])(
    'keeps all schema issues on the validated field (async: %s)',
    async (async) => {
      const screen = await render(<FieldSchemaParsing async={async} />)
      await screen.getByRole('button', { name: 'Submit' }).click()
      await expect
        .element(screen.getByRole('status', { name: 'Name errors' }))
        .toHaveTextContent(
          '[{"message":"Invalid item","path":["other",0]},{"message":"Check value"}]',
        )
      await expect
        .element(screen.getByRole('status', { name: 'Other errors' }))
        .toHaveTextContent('[]')
      await expect
        .element(screen.getByRole('status', { name: 'Form errors' }))
        .toHaveTextContent('[]')
    },
  )

  it('lets fields inspect transformed custom input without changing their value', async () => {
    const onParsed = vi.fn()
    const screen = await render(<FieldParsedValue onParsed={onParsed} />)
    await screen.getByRole('button', { name: 'Submit' }).click()
    await expect.poll(() => onParsed.mock.calls).toEqual([[3]])
    await expect
      .element(screen.getByRole('status', { name: 'Name value' }))
      .toHaveTextContent('" Alice "')
  })

  it.each([false, true])(
    'uses the custom parsing input to resolve array paths (async: %s)',
    async (async) => {
      const screen = await render(<ParsingInput async={async} />)
      await screen.getByRole('button', { name: 'Submit' }).click()
      await expect
        .element(screen.getByRole('status', { name: 'Parsed result' }))
        .toHaveTextContent(
          '{"success":false,"errors":{"form":[],"fields":{"items[0].name":[{"message":"Required","path":["items","0","name"]}]}}}',
        )
      await expect
        .element(screen.getByRole('status', { name: 'Values' }))
        .toHaveTextContent('{"items":{"0":{"name":""}}}')
    },
  )

  it('supports synchronous parsing during mount validation', async () => {
    const screen = await render(<MountSchemaParsing />)
    await expect
      .element(screen.getByRole('status', { name: 'Mount errors' }))
      .toHaveTextContent('[{"message":"Required","path":["name"]}]')
  })
})
