import React from 'react'
import { expectTypeOf } from 'vitest'
import { z } from 'zod'
import { createFormHook, formOptions, useForm } from '../../../src'

type Meta = { intent: 'save' | 'publish' }

const options = formOptions({
  defaultValues: { details: { title: '', subtitle: '' } },
  submitMeta: { intent: 'save' } as Meta,
  validators: [
    {
      triggers: ['change', 'blur', 'mount', 'server'],
      skipOnSubmit: (context) => {
        expectTypeOf(context.submitMeta).toEqualTypeOf<Meta | undefined>()
        expectTypeOf<Pick<typeof context, 'submitMeta'>>().toEqualTypeOf<{
          submitMeta?: Meta
        }>()
        expectTypeOf(context.formApi.handleSubmit)
          .parameter(0)
          .toEqualTypeOf<Meta | undefined>()
        return context.submitMeta?.intent === 'save'
      },
      triggerDebounceMs: ({ submitMeta }) => {
        expectTypeOf(submitMeta).toEqualTypeOf<Meta | undefined>()
        return 0
      },
      run: (context) => {
        if (context.event === 'submit') {
          expectTypeOf<Pick<typeof context, 'submitMeta'>>().toEqualTypeOf<{
            submitMeta: Meta
          }>()
        } else {
          expectTypeOf(context.submitMeta).toBeUndefined()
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
          when: ({ submitMeta }) => {
            expectTypeOf(submitMeta).toEqualTypeOf<Meta | undefined>()
            return true
          },
        },
      ],
      run: (context) => {
        if (context.event === 'submit') {
          expectTypeOf<Pick<typeof context, 'submitMeta'>>().toEqualTypeOf<{
            submitMeta: Meta
          }>()
        } else {
          expectTypeOf(context.submitMeta).toBeUndefined()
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
          skipOnSubmit: ({ submitMeta, groupApi }) => {
            expectTypeOf(submitMeta).toEqualTypeOf<Meta | undefined>()
            expectTypeOf(groupApi.handleSubmit)
              .parameter(0)
              .toEqualTypeOf<Meta | undefined>()
            return false
          },
          run: (context) => {
            if (context.event === 'submit') {
              expectTypeOf<Pick<typeof context, 'submitMeta'>>().toEqualTypeOf<{
                submitMeta: Meta
              }>()
            } else {
              expectTypeOf(context.submitMeta).toBeUndefined()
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
                skipOnSubmit: ({ submitMeta, fieldApi }) => {
                  expectTypeOf(submitMeta).toEqualTypeOf<Meta | undefined>()
                  expectTypeOf(fieldApi.form.handleSubmit)
                    .parameter(0)
                    .toEqualTypeOf<Meta | undefined>()
                  return false
                },
                triggers: [
                  {
                    trigger: 'change',
                    when: ({ submitMeta }) => {
                      expectTypeOf(submitMeta).toEqualTypeOf<Meta | undefined>()
                      return true
                    },
                  },
                ],
                run: (context) => {
                  if (context.event === 'submit') {
                    expectTypeOf<
                      Pick<typeof context, 'submitMeta'>
                    >().toEqualTypeOf<{ submitMeta: Meta }>()
                  } else {
                    expectTypeOf(context.submitMeta).toBeUndefined()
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
                triggerDebounceMs: ({ submitMeta }) => {
                  expectTypeOf(submitMeta).toEqualTypeOf<Meta | undefined>()
                  return 0
                },
                run: (context) => {
                  if (context.event === 'submit') {
                    expectTypeOf<
                      Pick<typeof context, 'submitMeta'>
                    >().toEqualTypeOf<{ submitMeta: Meta }>()
                  } else {
                    expectTypeOf(context.submitMeta).toBeUndefined()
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
                run: ({ submitMeta }) => {
                  expectTypeOf(submitMeta).toEqualTypeOf<Meta | undefined>()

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
        run: ({ submitMeta }) => {
          expectTypeOf(submitMeta).toBeUndefined()
          return null
        },
      },
    ],
    listeners: [
      {
        triggers: ['submit'],
        run: ({ submitMeta }) => {
          expectTypeOf(submitMeta).toBeUndefined()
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
          run: ({ submitMeta }) => {
            expectTypeOf(submitMeta).toBeUnknown()
            return null
          },
        },
      ],
    },
    fields: {
      listeners: [
        {
          triggers: ['submit'],
          run: ({ submitMeta }) => {
            expectTypeOf(submitMeta).toBeUnknown()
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
    submitMeta: null as Meta | null,
    validators: [
      {
        run: ({ submitMeta }) => {
          expectTypeOf(submitMeta).toEqualTypeOf<Meta | null>()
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
              expectTypeOf(context.submitMeta).toEqualTypeOf<Meta | null>()
            } else {
              expectTypeOf(context.submitMeta).toBeUndefined()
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
    submitMeta: 'save' as const,
    validators: [
      {
        // @ts-expect-error Validators cannot change the inferred metadata type.
        run: ({ submitMeta }: { submitMeta?: number }) => void submitMeta,
      },
    ],
  })
  // @ts-expect-error The metadata type stays inferred from the form option.
  form.handleSubmit('publish')
  return null
}
