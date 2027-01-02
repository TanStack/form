import { describe, expectTypeOf, it } from 'vitest'
import { z } from 'zod'
import { createServerSubmit, formOptions } from '../src'
import type {
  AnyFormOptions,
  FieldValidators,
  FormGroupValidators,
  FormReader,
  ServerSubmitHandler,
  ServerSubmitOptions,
  ServerSubmitReturnFor,
  ValidationIssue,
} from '../src'

type Values = { name: string }

describe('server validation types', () => {
  it('infers the submit callback and result for a custom adapter', async () => {
    function createAdapter<
      TOptions extends AnyFormOptions,
      TResult extends ServerSubmitReturnFor<TOptions>,
      TArgs extends unknown[] = [],
    >(
      options: TOptions,
      onSubmit: ServerSubmitHandler<TOptions, TResult, TArgs>,
    ) {
      const submit = createServerSubmit(options, { onSubmit })
      return (value: TOptions['defaultValues'], ...args: TArgs) =>
        submit({ value }, ...args)
    }

    const options = formOptions({
      defaultValues: { name: '' },
      validators: [
        { triggers: ['change'], run: () => undefined },
        {
          triggers: ['server'],
          run: z.object({ name: z.string().transform((name) => name.length) }),
        },
      ],
    })
    const save = createAdapter(
      options,
      async ({ value, validatorOutputs, createOutput }, id: number) => {
        expectTypeOf(value).toEqualTypeOf<Values>()
        expectTypeOf(validatorOutputs).toEqualTypeOf<
          [undefined, { name: number }]
        >()
        return createOutput({ id, length: validatorOutputs[1].name })
      },
    )
    expectTypeOf(save).parameters.toEqualTypeOf<[Values, number]>()
    const result = await save({ name: 'Tony' }, 1)
    expectTypeOf(result.values).toEqualTypeOf<Values | undefined>()
    if (result.success)
      expectTypeOf(result.data).toEqualTypeOf<{ id: number; length: number }>()
    // @ts-expect-error Return data through createOutput.
    createAdapter(options, () => ({ id: 1 }))
  })

  it('rejects passing the entire onSubmit context to a server action', () => {
    const options = { defaultValues: { name: '' } }
    const save = createServerSubmit(options, { onSubmit: () => undefined })
    formOptions({
      ...options,
      // @ts-expect-error The form API cannot be serialized for a server action.
      onSubmit: save,
    })
  })

  it('types restored values as optional form values', async () => {
    const value = { name: 'Tony' }
    const submit = createServerSubmit(
      { defaultValues: value },
      { onSubmit: () => undefined },
    )
    const result = await submit({ value })
    expectTypeOf(result.values).toEqualTypeOf<Values | undefined>()
    // @ts-expect-error Submitted values must match the form.
    await submit({ value: { name: 1 } })
  })

  it('requires complete reset values and accepts server reset options', () => {
    createServerSubmit(
      { defaultValues: { name: '', password: '' } },
      {
        onSubmit: ({ reset, value }) => {
          reset()
          reset(value, {
            discardSubmission: false,
            keepSubmissionAttempts: true,
            keepDefaultValues: true,
          })
          // @ts-expect-error A reset must include the password field.
          reset({ name: 'Tony' })
          // @ts-expect-error The server cannot run an updater on client values.
          reset(() => value)
        },
      },
    )
  })

  it('requires synchronous, complete restoration snapshots', () => {
    const options = { defaultValues: { name: '', password: '' } }
    createServerSubmit(options, {
      // @ts-expect-error A restored snapshot must include the password field.
      getValuesToRestore: (value) => ({ name: value.name }),
      onSubmit: () => undefined,
    })
    createServerSubmit(options, {
      // @ts-expect-error Restoration is synchronous.
      getValuesToRestore: async (value) => value,
      onSubmit: () => undefined,
    })
  })

  it('infers required and optional arguments after the submitted values', async () => {
    const save = createServerSubmit(
      { defaultValues: { name: '' } },
      {
        onSubmit: async (
          { value, createOutput },
          id: number,
          draft?: boolean,
        ) => createOutput({ id, name: value.name, draft }),
      },
    )
    expectTypeOf(save).parameters.toEqualTypeOf<
      [ServerSubmitOptions<Values>, number, boolean?]
    >()
    const result = await save({ value: { name: 'Tony' } }, 1)
    if (result.success) {
      expectTypeOf(result.data).toEqualTypeOf<{
        id: number
        name: string
        draft: boolean | undefined
      }>()
    }
  })

  it('preserves server schema values and output inference', async () => {
    const options = formOptions({
      defaultValues: { name: '' },
      validators: [
        {
          run: z
            .object({ name: z.string() })
            .transform(({ name }) => ({ nameLength: name.length })),
          triggers: ['server'],
        },
      ],
    })

    const submit = createServerSubmit(options, {
      getValuesToRestore: (value) => {
        expectTypeOf(value).toEqualTypeOf<Values>()
        return value
      },
      onSubmit: (ctx) => {
        expectTypeOf(ctx.validatorOutputs).toEqualTypeOf<
          [{ nameLength: number }]
        >()
        expectTypeOf(ctx.value).toEqualTypeOf<Values>()
        if (!ctx.value.name) return ctx.createErrorMap()
        return ctx.createOutput(ctx.validatorOutputs[0].nameLength)
      },
    })
    expectTypeOf(submit).parameters.toEqualTypeOf<
      [ServerSubmitOptions<Values>]
    >()
    const result = await submit({ value: { name: 'Tony' } })
    if (result.success)
      expectTypeOf(result.data).toEqualTypeOf<number | undefined>()
    // @ts-expect-error Return data through createOutput.
    createServerSubmit(options, { onSubmit: () => ({ id: 1 }) })
  })

  it('infers callback issues through onSubmit and only explicit outputs as data', async () => {
    const options = { defaultValues: { name: '' } }
    const save = createServerSubmit(options, {
      onSubmit: async ({ value, createValidationError, createOutput }) => {
        if (!value.name)
          return createValidationError({ message: 'Required', code: 42 })
        return createOutput({ id: value.name })
      },
    })
    const result = await save({ value: options.defaultValues })
    if (result.success)
      expectTypeOf(result.data).toEqualTypeOf<{ id: string }>()
    formOptions({
      ...options,
      serverState: result,
      onSubmit: ({ value }) => save({ value }),
      onSubmitInvalid: ({ formApi }) => {
        expectTypeOf(formApi.state.errors).toEqualTypeOf<
          Array<{ message: string; code: number }>
        >()
      },
    })
    const empty = await createServerSubmit(options, { onSubmit: () => {} })({
      value: options.defaultValues,
    })
    if (empty.success) expectTypeOf(empty.data).toBeUndefined()
  })

  it('excludes schema outputs and client-only errors from server state types', () => {
    const lengthOptions = formOptions({
      defaultValues: { name: '' },
      validators: [
        {
          run: z
            .object({ name: z.string() })
            .transform(({ name }) => name.length),
          triggers: ['server'],
        },
        {
          run: () => ({ message: 'Client A', clientA: true }),
          triggers: ['change'],
        },
      ],
    })
    const uppercaseOptions = formOptions({
      defaultValues: { name: '' },
      validators: [
        {
          run: z
            .object({ name: z.string() })
            .transform(({ name }) => name.toUpperCase()),
          triggers: ['server'],
        },
        {
          run: () => ({ message: 'Client B', clientB: true }),
          triggers: ['blur'],
        },
      ],
    })

    const saveLength = createServerSubmit(lengthOptions, { onSubmit: () => {} })
    const saveUppercase = createServerSubmit(uppercaseOptions, {
      onSubmit: () => {},
    })
    expectTypeOf(saveLength).returns.toEqualTypeOf<
      ReturnType<typeof saveUppercase>
    >()
  })

  it('exposes the client form only after narrowing the validation event', () => {
    formOptions({
      defaultValues: { name: '' },
      validators: [
        {
          triggers: ['server', 'change'],
          run: (context) => {
            expectTypeOf(context.event).toEqualTypeOf<
              'server' | 'change' | 'submit'
            >()
            expectTypeOf(context.value).toEqualTypeOf<Values>()
            if (context.event === 'server') {
              // @ts-expect-error Server validators do not receive a client form.
              void context.formApi
            } else {
              expectTypeOf(context.formApi).toEqualTypeOf<
                FormReader<Values, ValidationIssue>
              >()
              expectTypeOf(context.signal).toEqualTypeOf<AbortSignal>()
            }
          },
        },
        {
          triggers: [],
          skipOnSubmit: ({ formApi }) => {
            expectTypeOf(formApi.state.values).toEqualTypeOf<Values>()
            return false
          },
          triggerDebounceMs: 100,
          run: ({ formApi }) => {
            expectTypeOf(formApi).toEqualTypeOf<
              FormReader<Values, ValidationIssue>
            >()
          },
        },
      ],
    })
  })

  it('accepts boolean conditions on server triggers and rejects callbacks', () => {
    formOptions({
      defaultValues: { name: '' },
      validators: [
        { run: () => undefined, triggers: [{ trigger: 'server', when: true }] },
        {
          run: () => undefined,
          triggers: [{ trigger: 'server', when: false }],
        },
        {
          run: () => undefined,
          // @ts-expect-error Server trigger conditions must be booleans.
          triggers: [{ trigger: 'server', when: () => true }],
        },
      ],
    })
  })

  it('rejects server triggers on field and group validators', () => {
    const fieldValidators: FieldValidators<Values, string, Values, undefined> =
      [
        {
          run: () => undefined,
          triggers: [
            // @ts-expect-error Server triggers belong to form validators.
            'server',
          ],
        },
      ]
    const groupValidators: FormGroupValidators<Values, Values, undefined> = [
      {
        run: () => undefined,
        triggers: [
          // @ts-expect-error Server triggers belong to form validators.
          'server',
        ],
      },
    ]

    void fieldValidators
    void groupValidators
  })
})
