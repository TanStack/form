import React, { Suspense, lazy, memo } from 'react'
import { createFormHook, getFormHookHelpers, useForm } from '../../../src'
import type { ReactFormField } from '../../../src'

function Input({
  source,
  label,
  children,
}: {
  source: ReactFormField<string>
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

const { fieldComponent } = getFormHookHelpers()
const StringField = fieldComponent.strict()({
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

function OptionalValue({ source }: { source?: ReactFormField<string> | null }) {
  return <output>{source ? source.value : String(source)}</output>
}

const OptionalField = fieldComponent.strict()({
  component: OptionalValue,
  replaceProperty: 'source',
})

export function ExplicitProps() {
  const form = useAppForm({ defaultValues: { first: 'Ada', last: 'Lovelace' } })
  return (
    <form.Field name="first">
      {(first) => (
        <first.StringField label="First">
          <OptionalField source={null} />
          <OptionalField source={undefined} />
          <form.Field name="last">
            {(last) => {
              // A caller can forward a prop that its static type doesn't list.
              const props = { source: last, label: 'Last' }
              const forwarded: { label: string } = props
              return <first.StringField {...forwarded} />
            }}
          </form.Field>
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
      presets: fieldComponent.namespace({
        MemoLazy: memo(LazyField),
        LazyMemo: lazy(async () => {
          await ready
          return { default: MemoField }
        }),
        PreparedLazy: fieldComponent.strict()({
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
