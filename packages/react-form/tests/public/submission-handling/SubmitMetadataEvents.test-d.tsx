import React from 'react'
import { expectTypeOf } from 'vitest'
import { z } from 'zod'
import { createFormHook, formOptions, useForm } from '../../../src'

type Meta = { intent: 'save' | 'publish' }

const options = formOptions({
  defaultValues: { details: { title: '', subtitle: '' } },
  onSubmitMeta: { intent: 'save' } as Meta,
  validators: [
    {
      triggers: ['change', 'blur', 'mount', 'server'],
      skipOnSubmit: (context) => {
        expectTypeOf(context.meta).toEqualTypeOf<Meta | undefined>()
        expectTypeOf<Pick<typeof context, 'meta'>>().toEqualTypeOf<{
          meta?: Meta
        }>()
        expectTypeOf(context.formApi.handleSubmit)
          .parameter(0)
          .toEqualTypeOf<Meta | undefined>()
        return context.meta?.intent === 'save'
      },
      triggerDebounceMs: ({ meta }) => {
        expectTypeOf(meta).toEqualTypeOf<Meta | undefined>()
        return 0
      },
      run: (context) => {
        if (context.event === 'submit') {
          expectTypeOf<Pick<typeof context, 'meta'>>().toEqualTypeOf<{
            meta: Meta
          }>()
        } else {
          expectTypeOf(context.meta).toBeUndefined()
        }
        if (context.event === 'mount' || context.event === 'server') {
          // @ts-expect-error Preprocess and server contexts have no client form.
          context.formApi
        } else {
          expectTypeOf(context.formApi.handleSubmit)
            .parameter(0)
            .toEqualTypeOf<Meta | undefined>()
        }

        return null
      },
    },
  ],
  listeners: [
    {
      triggers: [
        {
          trigger: 'submit',
          when: ({ meta }) => {
            expectTypeOf(meta).toEqualTypeOf<Meta | undefined>()
            return true
          },
        },
      ],
      run: (context) => {
        if (context.event === 'submit') {
          expectTypeOf<Pick<typeof context, 'meta'>>().toEqualTypeOf<{
            meta: Meta
          }>()
        } else {
          expectTypeOf(context.meta).toBeUndefined()
        }
        expectTypeOf(context.formApi.handleSubmit)
          .parameter(0)
          .toEqualTypeOf<Meta | undefined>()

        return null
      },
    },
  ],
})

export function MetadataEventContexts() {
  const form = useForm(options)
  return (
    <form.FormGroup
      name="details"
      validators={[
        {
          skipOnSubmit: ({ meta, groupApi }) => {
            expectTypeOf(meta).toEqualTypeOf<Meta | undefined>()
            expectTypeOf(groupApi.handleSubmit)
              .parameter(0)
              .toEqualTypeOf<Meta | undefined>()
            return false
          },
          run: (context) => {
            if (context.event === 'submit') {
              expectTypeOf<Pick<typeof context, 'meta'>>().toEqualTypeOf<{
                meta: Meta
              }>()
            } else {
              expectTypeOf(context.meta).toBeUndefined()
            }
            expectTypeOf(context.groupApi.handleSubmit)
              .parameter(0)
              .toEqualTypeOf<Meta | undefined>()

            return null
          },
        },
      ]}
    >
      {(group) => (
        <>
          <group.Field
            name="title"
            validators={[
              {
                skipOnSubmit: ({ meta, fieldApi }) => {
                  expectTypeOf(meta).toEqualTypeOf<Meta | undefined>()
                  expectTypeOf(fieldApi.form.handleSubmit)
                    .parameter(0)
                    .toEqualTypeOf<Meta | undefined>()
                  return false
                },
                triggers: [
                  {
                    trigger: 'change',
                    when: ({ meta }) => {
                      expectTypeOf(meta).toEqualTypeOf<Meta | undefined>()
                      return true
                    },
                  },
                ],
                run: (context) => {
                  if (context.event === 'submit') {
                    expectTypeOf<Pick<typeof context, 'meta'>>().toEqualTypeOf<{
                      meta: Meta
                    }>()
                  } else {
                    expectTypeOf(context.meta).toBeUndefined()
                  }
                  expectTypeOf(context.fieldApi.form.handleSubmit)
                    .parameter(0)
                    .toEqualTypeOf<Meta | undefined>()

                  return null
                },
              },
            ]}
            listeners={[
              {
                triggers: ['submit', 'change'],
                triggerDebounceMs: ({ meta }) => {
                  expectTypeOf(meta).toEqualTypeOf<Meta | undefined>()
                  return 0
                },
                run: (context) => {
                  if (context.event === 'submit') {
                    expectTypeOf<Pick<typeof context, 'meta'>>().toEqualTypeOf<{
                      meta: Meta
                    }>()
                  } else {
                    expectTypeOf(context.meta).toBeUndefined()
                  }
                  expectTypeOf(context.fieldApi.form.handleSubmit)
                    .parameter(0)
                    .toEqualTypeOf<Meta | undefined>()

                  return null
                },
              },
            ]}
          >
            {() => null}
          </group.Field>
          <form.Field
            name="details.subtitle"
            validators={[
              {
                run: ({ meta }) => {
                  expectTypeOf(meta).toEqualTypeOf<Meta | undefined>()

                  return null
                },
              },
            ]}
          >
            {() => null}
          </form.Field>
        </>
      )}
    </form.FormGroup>
  )
}

export function OmittedMetadataEvents() {
  useForm({
    defaultValues: { title: '' },
    validators: [
      {
        run: ({ meta }) => {
          expectTypeOf(meta).toBeUndefined()
          return null
        },
      },
    ],
    listeners: [
      {
        triggers: ['submit'],
        run: ({ meta }) => {
          expectTypeOf(meta).toBeUndefined()
          return null
        },
      },
    ],
  })
  return null
}

const { useAppForm, appFormOptions } = createFormHook({
  fieldComponents: {},
  formComponents: {},
  defaultOptions: {
    forms: {
      listeners: [
        {
          triggers: ['submit'],
          run: ({ meta }) => {
            expectTypeOf(meta).toBeUnknown()
            return null
          },
        },
      ],
    },
    fields: {
      listeners: [
        {
          triggers: ['submit'],
          run: ({ meta }) => {
            expectTypeOf(meta).toBeUnknown()
            return null
          },
        },
      ],
    },
  },
})
const schemaOptions = appFormOptions.strictSchema(
  z.object({ title: z.string() }),
  {
    defaultValues: { title: '' },
    onSubmitMeta: null as Meta | null,
    validators: [
      {
        run: ({ meta }) => {
          expectTypeOf(meta).toEqualTypeOf<Meta | null>()
          return null
        },
      },
    ],
  },
)
export function AppMetadataEvents() {
  const form = useAppForm(schemaOptions)
  return (
    <form.Field
      name="title"
      validators={[
        {
          run: (context) => {
            if (context.event === 'submit') {
              expectTypeOf(context.meta).toEqualTypeOf<Meta | null>()
            } else {
              expectTypeOf(context.meta).toBeUndefined()
            }
            return null
          },
        },
      ]}
    >
      {() => null}
    </form.Field>
  )
}

export function RejectIncompatibleMetadataContexts() {
  const form = useForm({
    defaultValues: { title: '' },
    onSubmitMeta: 'save' as const,
    validators: [
      {
        // @ts-expect-error Validators cannot change the inferred metadata type.
        run: ({ meta }: { meta?: number }) => void meta,
      },
    ],
  })
  // @ts-expect-error The metadata type stays inferred from the form option.
  form.handleSubmit('publish')
  return null
}
