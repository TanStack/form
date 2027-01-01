import React from 'react'
import { expectTypeOf } from 'vitest'
import { z } from 'zod'
import {
  createFormHook,
  defineFieldGroup,
  formOptions,
  useForm,
} from '../../../src'
import type { TanStackForm } from '../../../src'

type Meta = { intent: 'save' | 'publish' }
const omittedOptions = formOptions({ defaultValues: { title: '' } })
expectTypeOf<TanStackForm<typeof omittedOptions>['handleSubmit']>()
  .parameter(0)
  .toBeUndefined()

export function InferredSubmitMetadata() {
  const form = useForm({
    defaultValues: { title: '', details: { name: '' } },
    onSubmitMeta: { intent: 'save' } as Meta,
    onSubmit: ({ meta, formApi }) => {
      expectTypeOf(meta).toEqualTypeOf<Meta>()
      expectTypeOf(formApi.handleSubmit)
        .parameter(0)
        .toEqualTypeOf<Meta | undefined>()
    },
    onSubmitInvalid: ({ meta, formApi }) => {
      expectTypeOf(meta).toEqualTypeOf<Meta>()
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
        onSubmit={({ meta, formApi, groupApi }) => {
          expectTypeOf(meta).toEqualTypeOf<Meta>()
          expectTypeOf(formApi.handleSubmit)
            .parameter(0)
            .toEqualTypeOf<Meta | undefined>()
          expectTypeOf(groupApi.handleSubmit)
            .parameter(0)
            .toEqualTypeOf<Meta | undefined>()
        }}
        onSubmitInvalid={({ meta, groupApi }) => {
          expectTypeOf(meta).toEqualTypeOf<Meta>()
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
      <form.FormGroup name="details" onSubmitMeta={{ intent: 'save' }}>
        {() => null}
      </form.FormGroup>
    </>
  )
}

export function OmittedAndNullableSubmitMetadata() {
  const omitted = useForm({
    defaultValues: { title: '', details: { name: '' } },
    onSubmit: ({ meta }) => {
      expectTypeOf(meta).toBeUndefined()
    },
    onSubmitInvalid: ({ meta }) => {
      expectTypeOf(meta).toBeUndefined()
    },
  })
  omitted.handleSubmit()
  omitted.handleSubmit(undefined)
  // @ts-expect-error Omitting onSubmitMeta infers undefined.
  omitted.handleSubmit({ intent: 'save' })

  const nullable = useForm({
    defaultValues: { title: '', details: { name: '' } },
    onSubmitMeta: null as Meta | null,
    onSubmit: ({ meta }) => {
      expectTypeOf(meta).toEqualTypeOf<Meta | null>()
    },
    listeners: [
      {
        triggers: ['submit'],
        run: (context) => {
          if (context.event === 'submit') {
            expectTypeOf(context.meta).toEqualTypeOf<Meta | null>()
          } else {
            expectTypeOf(context.meta).toBeUndefined()
          }
        },
      },
    ],
  })
  nullable.handleSubmit({ intent: 'publish' })
  nullable.handleSubmit(null)

  const inferred = useForm({
    defaultValues: { title: '' },
    onSubmitMeta: { retries: 0 },
    onSubmit: ({ meta }) => {
      expectTypeOf(meta).toEqualTypeOf<{ retries: number }>()
    },
  })
  inferred.handleSubmit({ retries: 2 })
  // @ts-expect-error Ordinary inference does not add unrelated properties.
  inferred.handleSubmit({ retries: 'two' })

  const literal = useForm({
    defaultValues: { title: '', details: { name: '' } },
    onSubmitMeta: 'save' as const,
  })
  // @ts-expect-error A literal stays narrow unless the consumer widens it.
  literal.handleSubmit('publish')
  return (
    <>
      <omitted.FormGroup
        name="details"
        onSubmit={({ meta }) => {
          expectTypeOf(meta).toBeUndefined()
        }}
      >
        {(group) => {
          expectTypeOf(group.handleSubmit).parameter(0).toBeUndefined()
          expectTypeOf(group.form.handleSubmit).parameter(0).toBeUndefined()
          group.handleSubmit()
          group.handleSubmit(undefined)
          // @ts-expect-error Group metadata stays undefined when omitted by the form.
          group.handleSubmit({ intent: 'save' })
          return null
        }}
      </omitted.FormGroup>
      <nullable.FormGroup
        name="details"
        onSubmit={({ meta }) => {
          expectTypeOf(meta).toEqualTypeOf<Meta | null>()
        }}
        onSubmitInvalid={({ meta }) => {
          expectTypeOf(meta).toEqualTypeOf<Meta | null>()
        }}
      >
        {(group) => {
          expectTypeOf(group.handleSubmit)
            .parameter(0)
            .toEqualTypeOf<Meta | null | undefined>()
          expectTypeOf(group.form.handleSubmit)
            .parameter(0)
            .toEqualTypeOf<Meta | null | undefined>()
          group.handleSubmit()
          group.handleSubmit(undefined)
          group.handleSubmit(null)
          group.handleSubmit({ intent: 'publish' })
          // @ts-expect-error Nullable metadata still rejects other values.
          group.handleSubmit({ intent: 'delete' })
          return null
        }}
      </nullable.FormGroup>
      <literal.FormGroup name="details">
        {(group) => {
          expectTypeOf(group.handleSubmit)
            .parameter(0)
            .toEqualTypeOf<'save' | undefined>()
          group.handleSubmit()
          group.handleSubmit('save')
          // @ts-expect-error Groups preserve the owner's literal metadata type.
          group.handleSubmit('publish')
          return null
        }}
      </literal.FormGroup>
    </>
  )
}

export function UnknownSubmitMetadata() {
  const form = useForm({
    defaultValues: { details: { name: '' } },
    onSubmitMeta: undefined as unknown,
  })

  return (
    <form.FormGroup
      name="details"
      onSubmit={({ meta, groupApi }) => {
        expectTypeOf(meta).toBeUnknown()
        expectTypeOf(groupApi.handleSubmit).parameter(0).toBeUnknown()
      }}
    >
      {(group) => {
        expectTypeOf(group.handleSubmit).parameter(0).toBeUnknown()
        expectTypeOf(group.form.handleSubmit).parameter(0).toBeUnknown()
        return null
      }}
    </form.FormGroup>
  )
}

const schema = z.object({ title: z.string() })
const strictOptions = formOptions.strictSchema(schema, {
  defaultValues: { title: '' },
  onSubmitMeta: { intent: 'save' } as Meta,
  onSubmit: ({ meta, value }) => {
    expectTypeOf(meta).toEqualTypeOf<Meta>()
    expectTypeOf(value).toEqualTypeOf<{ title: string }>()
  },
})
const looseOptions = formOptions.looseSchema(schema, {
  defaultValues: { title: null },
  onSubmitMeta: { intent: 'save' } as Meta,
  onSubmitInvalid: ({ meta }) => {
    expectTypeOf(meta).toEqualTypeOf<Meta>()
  },
})
const sharedOptions = formOptions({
  defaultValues: { title: '' },
  onSubmitMeta: { intent: 'save' } as Meta,
})

const { useAppForm, appFormOptions } = createFormHook({
  fieldComponents: {},
  formComponents: {},
  defaultOptions: {
    forms: {
      onSubmitInvalid: ({ meta }) => {
        expectTypeOf(meta).toBeUnknown()
      },
    },
    formGroups: {
      onSubmitInvalid: ({ meta }) => {
        expectTypeOf(meta).toBeUnknown()
      },
    },
  },
})
const appOptions = appFormOptions(sharedOptions)
const omittedAppOptions = appFormOptions({ defaultValues: { title: '' } })
expectTypeOf<TanStackForm<typeof omittedAppOptions>['handleSubmit']>()
  .parameter(0)
  .toBeUndefined()
type SharedAppForm = TanStackForm<typeof appOptions>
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
    onSubmitMeta: 'save' as const,
    onSubmit: ({ meta }: { meta: 'save' | 'publish' | undefined }) => {
      void meta
    },
  })
  // @ts-expect-error A callback's wider parameter cannot widen inferred metadata.
  form.handleSubmit('publish')
  useForm({
    defaultValues: { title: '' },
    onSubmitMeta: 'save' as const,
    // @ts-expect-error A callback cannot independently choose the metadata type.
    onSubmit: ({ meta }: { meta: number }) => void meta,
  })
  return null
}
