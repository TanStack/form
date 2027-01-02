import React from 'react'
import { expectTypeOf } from 'vitest'
import { useForm } from '../../../src'

export function GroupContextTypes() {
  const form = useForm({
    defaultValues: { country: 'CH', address: { city: 'Bern', lines: ['one'] } },
    onSubmitMeta: { publish: false },
  })
  return (
    <form.FormGroup
      name="address"
      validators={[
        {
          watchFields: [
            'country',
            // @ts-expect-error Watches use paths from the owner
            'city',
          ],
          triggers: [
            {
              trigger: 'blur',
              when: ({ groupApi, formApi, event, fieldApi }) => {
                expectTypeOf(event).toEqualTypeOf<'blur' | 'change'>()
                expectTypeOf(
                  groupApi.form.getFieldValue('country'),
                ).toEqualTypeOf<string>()
                expectTypeOf(fieldApi?.form.state.values.country).toEqualTypeOf<
                  string | undefined
                >()
                return formApi.state.values.country === 'CH'
              },
            },
          ],
          skipOnSubmit: ({ meta }) => !meta.publish,
          triggerDebounceMs: ({ event, groupApi }) =>
            event === 'blur'
              ? 0
              : groupApi.form.getFieldValue('country').length,
          run: ({ groupApi, formApi, fieldApi, value }) => {
            // @ts-expect-error The owning form is also a reader.
            groupApi.form.setFieldValue('country', 'DE')
            // @ts-expect-error Readers cannot subscribe to group state.
            void groupApi.store
            // @ts-expect-error A triggering field cannot reset its form.
            fieldApi?.form.reset()
            expectTypeOf(groupApi.defaultValues).toEqualTypeOf<typeof value>()
            expectTypeOf(
              formApi.getFieldValue('country'),
            ).toEqualTypeOf<string>()
            expectTypeOf(fieldApi?.form.getFieldValue('country')).toEqualTypeOf<
              string | undefined
            >()
            // @ts-expect-error The owning form has no city at its root
            formApi.getFieldValue('city')
            return undefined
          },
        },
      ]}
      listeners={[
        {
          watchFields: ['country'],
          triggers: [
            {
              trigger: 'submit',
              when: ({ event, meta, scope, groupApi }) => {
                // @ts-expect-error Listener predicates cannot reset a group.
                groupApi.reset()
                expectTypeOf(scope).toEqualTypeOf<'group'>()
                return (
                  event === 'submit' &&
                  meta.publish &&
                  groupApi.state.meta.isBlurred
                )
              },
            },
          ],
          triggerDebounceMs: ({ fieldApi }) => {
            // @ts-expect-error A delay callback cannot write to the owner.
            fieldApi?.form.setFieldValue('country', 'DE')
            return 0
          },
          run: ({ formApi, groupApi, fieldApi, value }) => {
            // @ts-expect-error The triggering field's value type is unknown.
            fieldApi?.handleChange('DE')
            fieldApi?.form.setFieldValue('country', 'DE')
            formApi.setFieldValue('country', 'FR')
            groupApi.pushFieldValue('lines', value.city)
            // @ts-expect-error Group writes are relative
            groupApi.setFieldValue('country', 'FR')
          },
        },
      ]}
    >
      {(group) => {
        // @ts-expect-error Group metadata is read-only even on a writable group.
        group.state.meta.isTouched = false
        expectTypeOf(group.state.isDefaultValue).toEqualTypeOf<boolean>()
        expectTypeOf(group.state.meta.isSelfTouched).toEqualTypeOf<boolean>()
        expectTypeOf(group.getFieldValue('city')).toEqualTypeOf<string>()
        return null
      }}
    </form.FormGroup>
  )
}
