import React from 'react'
import { expectTypeOf } from 'vitest'
import { useForm } from '../../../src'

type Meta = { intent: 'save' | 'publish' }

export function GroupFieldValidatorOwners() {
  const form = useForm({
    defaultValues: {
      budget: 100,
      details: { name: '', aliases: [''] },
    },
    onSubmitMeta: { intent: 'save' } as Meta,
  })

  return (
    <form.FormGroup name="details">
      {(group) => (
        <>
          <group.Field
            name="name"
            validators={[
              {
                watchFields: ['aliases'],
                triggers: [
                  {
                    trigger: 'change',
                    when: ({ formApi, fieldApi, value }) => {
                      expectTypeOf(value).toEqualTypeOf<string>()
                      expectTypeOf(
                        formApi.getFieldValue('budget'),
                      ).toEqualTypeOf<number>()
                      expectTypeOf(
                        fieldApi.form.getFieldValue('details.name'),
                      ).toEqualTypeOf<string>()
                      return true
                    },
                  },
                ],
                skipOnSubmit: ({ formApi, fieldApi, meta }) => {
                  expectTypeOf(meta).toEqualTypeOf<Meta | undefined>()
                  expectTypeOf(
                    formApi.getFieldValue('details.name'),
                  ).toEqualTypeOf<string>()
                  expectTypeOf(
                    fieldApi.form.getFieldValue('budget'),
                  ).toEqualTypeOf<number>()
                  return false
                },
                triggerDebounceMs: ({ formApi, fieldApi }) => {
                  expectTypeOf(
                    formApi.getFieldValue('budget'),
                  ).toEqualTypeOf<number>()
                  expectTypeOf(
                    fieldApi.form.getFieldValue('details.name'),
                  ).toEqualTypeOf<string>()
                  return 0
                },
                run: (context) => {
                  expectTypeOf(context.value).toEqualTypeOf<string>()
                  expectTypeOf(context.fieldApi.value).toEqualTypeOf<string>()
                  expectTypeOf(
                    context.formApi.getFieldValue('budget'),
                  ).toEqualTypeOf<number>()
                  expectTypeOf(
                    context.fieldApi.form.getFieldValue('details.name'),
                  ).toEqualTypeOf<string>()
                  // @ts-expect-error Relative group paths do not exist on the root form.
                  context.formApi.getFieldValue('name')
                  // @ts-expect-error The field's owner is also the root form.
                  context.fieldApi.form.getFieldValue('aliases')
                  expectTypeOf(context.formApi.handleSubmit)
                    .parameter(0)
                    .toEqualTypeOf<Meta | undefined>()
                  expectTypeOf(context.fieldApi.form.handleSubmit)
                    .parameter(0)
                    .toEqualTypeOf<Meta | undefined>()
                  if (context.event === 'submit') {
                    expectTypeOf<Pick<typeof context, 'meta'>>().toEqualTypeOf<{
                      meta: Meta
                    }>()
                  } else {
                    expectTypeOf(context.meta).toBeUndefined()
                  }
                  return null
                },
              },
              {
                watchFields: [
                  // @ts-expect-error Watches stay relative to the group.
                  'details.name',
                  // @ts-expect-error Root fields outside the group cannot be watched here.
                  'budget',
                ],
                run: () => undefined,
              },
            ]}
          >
            {() => null}
          </group.Field>
          <group.ArrayField
            name="aliases"
            validators={[
              {
                watchFields: ['name'],
                run: ({ formApi, fieldApi, value, meta }) => {
                  expectTypeOf(value).toEqualTypeOf<Array<string>>()
                  expectTypeOf(fieldApi.value).toEqualTypeOf<Array<string>>()
                  expectTypeOf(fieldApi.pushValue)
                    .parameter(0)
                    .toEqualTypeOf<string>()
                  expectTypeOf(
                    formApi.getFieldValue('budget'),
                  ).toEqualTypeOf<number>()
                  expectTypeOf(
                    fieldApi.form.getFieldValue('details.aliases'),
                  ).toEqualTypeOf<Array<string>>()
                  // @ts-expect-error The array field's owner is the root form.
                  fieldApi.form.getFieldValue('aliases')
                  expectTypeOf(meta).toEqualTypeOf<Meta | undefined>()
                  return null
                },
              },
            ]}
          >
            {() => null}
          </group.ArrayField>
        </>
      )}
    </form.FormGroup>
  )
}
