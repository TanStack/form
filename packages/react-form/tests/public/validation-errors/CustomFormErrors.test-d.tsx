import React from 'react'
import { expectTypeOf } from 'vitest'
import { z } from 'zod'
import { createFormHook, formOptions, useForm } from '../../../src'
import type { ReactFormType, ValidationIssue } from '../../../src'

type ScopedIssue = { message: string; scope: string }

const { appFormOptions, useAppForm } = createFormHook({
  fieldComponents: {},
  formComponents: {},
})

export function InlineCustomErrors() {
  const form = useForm({
    defaultValues: { name: '' },
    validators: [
      {
        run: ({ value }) =>
          value.name
            ? undefined
            : {
                form: { message: 'Invalid profile', scope: 'form' },
                fields: {
                  name: { message: 'Name is required', scope: 'profile' },
                },
              },
      },
    ],
  })

  expectTypeOf(form.state.errors).toEqualTypeOf<Array<ScopedIssue>>()

  return (
    <form.Field name="name">
      {(field) => {
        expectTypeOf(field.errors).toEqualTypeOf<Array<ScopedIssue>>()
        expectTypeOf(field.errors[0]?.scope).toEqualTypeOf<string | undefined>()
        return null
      }}
    </form.Field>
  )
}

export function InlineAppCustomErrors() {
  const form = useAppForm({
    defaultValues: { name: '' },
    validators: [
      {
        run: async ({ value }) =>
          value.name
            ? undefined
            : {
                form: { message: 'Invalid profile', scope: 'form' },
                fields: {
                  name: { message: 'Name is required', scope: 'profile' },
                },
              },
      },
    ],
  })

  expectTypeOf(form.state.errors).toEqualTypeOf<Array<ScopedIssue>>()

  return (
    <form.Field name="name">
      {(field) => {
        expectTypeOf(field.errors).toEqualTypeOf<Array<ScopedIssue>>()
        expectTypeOf(field.errors[0]?.scope).toEqualTypeOf<string | undefined>()
        return null
      }}
    </form.Field>
  )
}

const sharedOptions = formOptions({
  defaultValues: { name: '' },
  validators: [
    {
      run: () => ({
        form: { message: 'Invalid profile', scope: 'form' },
        fields: { name: { message: 'Name is required', scope: 'profile' } },
      }),
    },
  ],
  listeners: [
    {
      triggers: ['submit'],
      run: ({ formApi }) => {
        expectTypeOf(formApi.state.errors).toEqualTypeOf<
          Array<ScopedIssue | ValidationIssue>
        >()
      },
    },
  ],
  onSubmitInvalid: ({ formApi }) => {
    expectTypeOf(formApi.state.errors).toEqualTypeOf<
      Array<ScopedIssue | ValidationIssue>
    >()
  },
})

type SharedForm = ReactFormType<typeof sharedOptions>

function SharedChild({ form }: { form: SharedForm }) {
  return (
    <form.Field name="name">
      {(field) => {
        expectTypeOf(field.errors).toEqualTypeOf<Array<ValidationIssue>>()
        // @ts-expect-error A component can add submission errors without scope.
        field.errors[0]?.scope
        return null
      }}
    </form.Field>
  )
}

export function SharedCustomErrors() {
  const direct = useForm(sharedOptions)
  const spread = useForm({ ...sharedOptions })
  const submitted = useForm({
    ...sharedOptions,
    onSubmit: ({ createValidationError }) =>
      createValidationError({ fields: { name: { message: 'Server error' } } }),
  })

  expectTypeOf(direct.state.errors).toEqualTypeOf<Array<ScopedIssue>>()
  expectTypeOf(spread.state.errors).toEqualTypeOf<Array<ScopedIssue>>()
  expectTypeOf(direct).toExtend<SharedForm>()
  expectTypeOf(spread).toExtend<SharedForm>()
  expectTypeOf(submitted).toExtend<SharedForm>()

  return (
    <>
      <direct.Field name="name">
        {(field) => {
          expectTypeOf(field.errors).toEqualTypeOf<Array<ScopedIssue>>()
          return null
        }}
      </direct.Field>
      <spread.Field name="name">
        {(field) => {
          expectTypeOf(field.errors[0]?.scope).toEqualTypeOf<
            string | undefined
          >()
          return null
        }}
      </spread.Field>
      <SharedChild form={submitted} />
    </>
  )
}

const sharedAppOptions = appFormOptions({
  defaultValues: { name: '' },
  validators: [
    {
      run: () => ({
        form: { message: 'Invalid profile', scope: 'form' },
        fields: { name: { message: 'Name is required', scope: 'profile' } },
      }),
    },
  ],
})

export function SharedAppCustomErrors() {
  const direct = useAppForm(sharedAppOptions)
  const spread = useAppForm({ ...sharedAppOptions })
  const submitted = useAppForm({
    ...sharedAppOptions,
    onSubmit: async ({ createValidationError }) =>
      createValidationError({ fields: { name: { message: 'Server error' } } }),
  })

  expectTypeOf(direct.state.errors).toEqualTypeOf<Array<ScopedIssue>>()
  expectTypeOf(spread.state.errors).toEqualTypeOf<Array<ScopedIssue>>()
  expectTypeOf(direct).toExtend<ReactFormType<typeof sharedAppOptions>>()
  expectTypeOf(submitted).toExtend<ReactFormType<typeof sharedAppOptions>>()

  return (
    <spread.Field name="name">
      {(field) => {
        expectTypeOf(field.errors).toEqualTypeOf<Array<ScopedIssue>>()
        return null
      }}
    </spread.Field>
  )
}

export function UnknownSubmitErrors() {
  const form = useForm(
    formOptions({
      ...sharedOptions,
      onSubmit: (): unknown => undefined,
    }),
  )
  const appForm = useAppForm({
    ...sharedAppOptions,
    onSubmit: async (): Promise<unknown> => undefined,
  })

  expectTypeOf(form.state.errors).toEqualTypeOf<
    Array<ScopedIssue | ValidationIssue>
  >()
  expectTypeOf(appForm.state.errors).toEqualTypeOf<
    Array<ScopedIssue | ValidationIssue>
  >()

  return (
    <>
      <form.Field name="name">
        {(field) => {
          // @ts-expect-error An unknown submission result can omit scope.
          field.errors[0]?.scope
          return null
        }}
      </form.Field>
      <appForm.Field name="name">
        {(field) => {
          // @ts-expect-error An unknown async submission result can omit scope.
          field.errors[0]?.scope
          return null
        }}
      </appForm.Field>
    </>
  )
}

const knownSubmitOptions = formOptions({
  ...sharedOptions,
  onSubmit: ({ createValidationError }) =>
    createValidationError({
      fields: { name: { message: 'Server error', code: 400 } },
    }),
})

function KnownSharedChild({
  form,
}: {
  form: ReactFormType<typeof knownSubmitOptions>
}) {
  return (
    <form.Field name="name">
      {(field) => {
        expectTypeOf(field.errors).toEqualTypeOf<
          Array<ScopedIssue | { message: string; code: number }>
        >()
        return null
      }}
    </form.Field>
  )
}

export function KnownSharedSubmitErrors() {
  const form = useForm(knownSubmitOptions)
  const appForm = useAppForm(knownSubmitOptions)

  expectTypeOf(form).toExtend<ReactFormType<typeof knownSubmitOptions>>()
  expectTypeOf(appForm).toExtend<ReactFormType<typeof knownSubmitOptions>>()

  return (
    <>
      <KnownSharedChild form={form} />
      <KnownSharedChild form={appForm} />
    </>
  )
}

const schema = z.object({ name: z.string() })
const strictOptions = formOptions.strictSchema(schema, {
  defaultValues: { name: '' },
  validators: [
    {
      run: () => ({
        fields: { name: { message: 'Name is required', scope: 'profile' } },
      }),
    },
  ],
})
const looseOptions = appFormOptions.looseSchema(schema, {
  defaultValues: { name: null },
  validators: [
    {
      run: () => ({
        fields: { name: { message: 'Name is required', scope: 'profile' } },
      }),
    },
  ],
})

export function SchemaOptionsCustomErrors() {
  const strict = useForm(strictOptions)
  const loose = useAppForm(looseOptions)

  return (
    <>
      <strict.Field name="name">
        {(field) => {
          expectTypeOf(field.errors).toEqualTypeOf<Array<ScopedIssue>>()
          return null
        }}
      </strict.Field>
      <loose.Field name="name">
        {(field) => {
          expectTypeOf(field.errors).toEqualTypeOf<Array<ScopedIssue>>()
          return null
        }}
      </loose.Field>
    </>
  )
}
