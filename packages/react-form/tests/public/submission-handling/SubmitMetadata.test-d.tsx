import React from 'react'
import { expectTypeOf } from 'vitest'
import { z } from 'zod'
import {
  createFormHook,
  defineFieldGroup,
  formOptions,
  useForm,
} from '../../../src'
import type { ReactForm } from '../../../src'

type Meta = { intent: 'save' | 'publish' }
const omittedOptions = formOptions({ defaultValues: { title: '' } })
expectTypeOf<ReactForm<typeof omittedOptions>['handleSubmit']>()
  .parameter(0)
  .toBeUndefined()

export function InferredSubmitMetadata() {
  const form = useForm({
    defaultValues: { title: '', details: { name: '' } },
    submitMeta: { intent: 'save' } as Meta,
    onSubmit: ({ submitMeta, formApi }) => {
      expectTypeOf(submitMeta).toEqualTypeOf<Meta>()
      expectTypeOf(formApi.handleSubmit)
        .parameter(0)
        .toEqualTypeOf<Meta | undefined>()
    },
    onSubmitInvalid: ({ submitMeta, formApi }) => {
      expectTypeOf(submitMeta).toEqualTypeOf<Meta>()
      expectTypeOf(formApi.handleSubmit)
        .parameter(0)
        .toEqualTypeOf<Meta | undefined>()
    },
  })
  form.handleSubmit()
  form.handleSubmit(undefined)
  form.handleSubmit({ intent: 'publish' })
  // @ts-expect-error An attempt cannot widen the metadata type.
  form.handleSubmit({ intent: 'delete' })
  // @ts-expect-error Metadata is not inferred from the form's values.
  form.handleSubmit({ title: '' })

  return (
    <>
      <form.Field name="title">
        {(field) => {
          expectTypeOf(field.form.handleSubmit)
            .parameter(0)
            .toEqualTypeOf<Meta | undefined>()
          return null
        }}
      </form.Field>
      <form.FormGroup
        name="details"
        onSubmit={({ submitMeta, formApi, groupApi }) => {
          expectTypeOf(submitMeta).toEqualTypeOf<Meta>()
          expectTypeOf(formApi.handleSubmit)
            .parameter(0)
            .toEqualTypeOf<Meta | undefined>()
          expectTypeOf(groupApi.handleSubmit)
            .parameter(0)
            .toEqualTypeOf<Meta | undefined>()
        }}
        onSubmitInvalid={({ submitMeta, groupApi }) => {
          expectTypeOf(submitMeta).toEqualTypeOf<Meta>()
          expectTypeOf(groupApi.handleSubmit)
            .parameter(0)
            .toEqualTypeOf<Meta | undefined>()
        }}
      >
        {(group) => {
          group.handleSubmit({ intent: 'publish' })
          group.handleSubmit(undefined)
          // @ts-expect-error Groups inherit the form's metadata type.
          group.handleSubmit('publish')
          return (
            <group.Field name="name">
              {(field) => {
                expectTypeOf(field.form.handleSubmit)
                  .parameter(0)
                  .toEqualTypeOf<Meta | undefined>()
                return null
              }}
            </group.Field>
          )
        }}
      </form.FormGroup>
      {/* @ts-expect-error Groups cannot configure a metadata default. */}
      <form.FormGroup name="details" submitMeta={{ intent: 'save' }}>
        {() => null}
      </form.FormGroup>
    </>
  )
}

export function OmittedAndNullableSubmitMetadata() {
  const omitted = useForm({
    defaultValues: { title: '' },
    onSubmit: ({ submitMeta }) => {
      expectTypeOf(submitMeta).toBeUndefined()
    },
    onSubmitInvalid: ({ submitMeta }) => {
      expectTypeOf(submitMeta).toBeUndefined()
    },
  })
  omitted.handleSubmit()
  omitted.handleSubmit(undefined)
  // @ts-expect-error Omitting submitMeta infers undefined.
  omitted.handleSubmit({ intent: 'save' })

  const nullable = useForm({
    defaultValues: { title: '' },
    submitMeta: null as Meta | null,
    onSubmit: ({ submitMeta }) => {
      expectTypeOf(submitMeta).toEqualTypeOf<Meta | null>()
    },
    listeners: [
      {
        triggers: ['submit'],
        run: (context) => {
          if (context.event === 'submit') {
            expectTypeOf(context.submitMeta).toEqualTypeOf<Meta | null>()
          } else {
            expectTypeOf(context.submitMeta).toBeUndefined()
          }
        },
      },
    ],
  })
  nullable.handleSubmit({ intent: 'publish' })
  nullable.handleSubmit(null)

  const inferred = useForm({
    defaultValues: { title: '' },
    submitMeta: { retries: 0 },
    onSubmit: ({ submitMeta }) => {
      expectTypeOf(submitMeta).toEqualTypeOf<{ retries: number }>()
    },
  })
  inferred.handleSubmit({ retries: 2 })
  // @ts-expect-error Ordinary inference does not add unrelated properties.
  inferred.handleSubmit({ retries: 'two' })

  const literal = useForm({
    defaultValues: { title: '' },
    submitMeta: 'save' as const,
  })
  // @ts-expect-error A literal stays narrow unless the consumer widens it.
  literal.handleSubmit('publish')
  return null
}

const schema = z.object({ title: z.string() })
const strictOptions = formOptions.strictSchema(schema, {
  defaultValues: { title: '' },
  submitMeta: { intent: 'save' } as Meta,
  onSubmit: ({ submitMeta, value }) => {
    expectTypeOf(submitMeta).toEqualTypeOf<Meta>()
    expectTypeOf(value).toEqualTypeOf<{ title: string }>()
  },
})
const looseOptions = formOptions.looseSchema(schema, {
  defaultValues: { title: null },
  submitMeta: { intent: 'save' } as Meta,
  onSubmitInvalid: ({ submitMeta }) => {
    expectTypeOf(submitMeta).toEqualTypeOf<Meta>()
  },
})
const sharedOptions = formOptions({
  defaultValues: { title: '' },
  submitMeta: { intent: 'save' } as Meta,
})

const { useAppForm, appFormOptions } = createFormHook({
  fieldComponents: {},
  formComponents: {},
  defaultOptions: {
    forms: {
      onSubmitInvalid: ({ submitMeta }) => {
        expectTypeOf(submitMeta).toBeUnknown()
      },
    },
    formGroups: {
      onSubmitInvalid: ({ submitMeta }) => {
        expectTypeOf(submitMeta).toBeUnknown()
      },
    },
  },
})
const appOptions = appFormOptions(sharedOptions)
const omittedAppOptions = appFormOptions({ defaultValues: { title: '' } })
expectTypeOf<ReactForm<typeof omittedAppOptions>['handleSubmit']>()
  .parameter(0)
  .toBeUndefined()
type SharedAppForm = ReactForm<typeof appOptions>
expectTypeOf<SharedAppForm['handleSubmit']>()
  .parameter(0)
  .toEqualTypeOf<Meta | undefined>()

const fields = defineFieldGroup(({ strict }) => ({ title: strict<string>() }))
function TitleFields({ fields: bound }: { fields: typeof fields.fields }) {
  return <bound.Field name="title">{() => null}</bound.Field>
}
const TitleSection = fields.bindComponent(TitleFields, 'fields')

export function ReusableSubmitMetadata() {
  const strict = useForm(strictOptions)
  const loose = useForm(looseOptions)
  const shared = useForm(sharedOptions)
  const app = useAppForm(appOptions)
  expectTypeOf(strict.handleSubmit)
    .parameter(0)
    .toEqualTypeOf<Meta | undefined>()
  expectTypeOf(loose.handleSubmit)
    .parameter(0)
    .toEqualTypeOf<Meta | undefined>()
  expectTypeOf(shared.handleSubmit)
    .parameter(0)
    .toEqualTypeOf<Meta | undefined>()
  expectTypeOf(app.handleSubmit).parameter(0).toEqualTypeOf<Meta | undefined>()
  return <TitleSection form={app} />
}

export function CallbackCannotWidenSubmitMetadata() {
  const form = useForm({
    defaultValues: { title: '' },
    submitMeta: 'save' as const,
    onSubmit: ({
      submitMeta,
    }: {
      submitMeta: 'save' | 'publish' | undefined
    }) => {
      void submitMeta
    },
  })
  // @ts-expect-error A callback's wider parameter cannot widen inferred metadata.
  form.handleSubmit('publish')
  useForm({
    defaultValues: { title: '' },
    submitMeta: 'save' as const,
    // @ts-expect-error A callback cannot independently choose the metadata type.
    onSubmit: ({ submitMeta }: { submitMeta: number }) => void submitMeta,
  })
  return null
}
