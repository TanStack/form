import React, { Suspense, lazy, memo } from 'react'
import { createFormHook, getFormHookHelpers, useForm } from '../../../src'
import type { FormField, ReadonlyFormField } from '../../../src'

function Input({
  source,
  label,
  children,
}: {
  source: FormField<string>
  label: string
  children?: React.ReactNode
}) {
  return (
    <>
      <input
        aria-label={label}
        value={source.value}
        onChange={(event) => source.handleChange(event.target.value)}
      />
      {children}
    </>
  )
}

const { fieldComponent, formHook } = getFormHookHelpers()
const StringField = fieldComponent.create({
  component: Input,
  replaceProperty: 'source',
})
const { useAppForm } = createFormHook({ fieldComponents: { StringField } })

export function NestedFields() {
  const form = useAppForm({ defaultValues: { parent: 'P', child: 'C' } })
  return (
    <form.Field name="parent">
      {(parent) => (
        <parent.StringField label="Parent">
          <form.Field name="child">
            {(child) => (
              <>
                <child.StringField label="Child" />
                <parent.StringField label="Nested parent">
                  <StringField source={child} label="Explicit child" />
                </parent.StringField>
              </>
            )}
          </form.Field>
        </parent.StringField>
      )}
    </form.Field>
  )
}

export function DirectField() {
  const form = useForm({ defaultValues: { name: 'Ada' } })
  return (
    <form.Field name="name">
      {(field) => <StringField source={field} label="Name" />}
    </form.Field>
  )
}

function OptionalValue(props: { source?: ReadonlyFormField<string> | null }) {
  if (!('source' in props)) return <output>omitted</output>
  const { source } = props
  return <output>{source ? source.value : String(source)}</output>
}

export const OptionalField = fieldComponent.create({
  component: OptionalValue,
  replaceProperty: 'source',
})

export function ExplicitProps() {
  const form = useAppForm({ defaultValues: { first: 'Ada' } })
  return (
    <form.Field name="first">
      {(first) => (
        <first.StringField label="First">
          <OptionalField />
          <OptionalField source={null} />
          <OptionalField source={undefined} />
        </first.StringField>
      )}
    </form.Field>
  )
}

export function createLazyFields(ready: Promise<void>) {
  const MemoField = memo(StringField)
  const LazyField = lazy(async () => {
    await ready
    return { default: StringField }
  })
  const { useAppForm: useLazyForm } = createFormHook({
    fieldComponents: {
      presets: formHook.namespace({
        MemoLazy: memo(LazyField),
        LazyMemo: lazy(async () => {
          await ready
          return { default: MemoField }
        }),
        PreparedLazy: fieldComponent.create({
          component: lazy(async () => {
            await ready
            return { default: Input }
          }),
          replaceProperty: 'source',
        }),
      }),
    },
  })

  return function LazyFields({ name }: { name: 'first' | 'last' }) {
    const form = useLazyForm({
      defaultValues: { first: 'Ada', last: 'Lovelace', child: 'Child' },
    })
    return (
      <form.Field name={name}>
        {(outer) => (
          <form.Field name="child">
            {(child) => (
              <Suspense fallback="Loading">
                <outer.presets.MemoLazy label="Memo lazy" />
                <outer.presets.LazyMemo label="Lazy memo" />
                <outer.presets.PreparedLazy label="Prepared lazy" />
                <LazyField source={child} label="Direct lazy" />
              </Suspense>
            )}
          </form.Field>
        )}
      </form.Field>
    )
  }
}
