import React, { lazy, memo } from 'react'
import { expectTypeOf } from 'vitest'
import { createFormHook, getFormHookHelpers } from '../../../src'
import type { FormField } from '../../../src'

function Input(props: { source?: FormField<string> | null; label: string }) {
  return (
    <input
      aria-label={props.label}
      onChange={(event) => props.source?.handleChange(event.target.value)}
    />
  )
}

const { fieldComponent } = getFormHookHelpers()
const prepare = fieldComponent.create
const MemoInput = memo(Input)
const LazyInput = lazy(async () => ({ default: Input }))
const Prepared = prepare({ component: Input, replaceProperty: 'source' })
const MemoPrepared = memo(Prepared)
const PropsOnly: React.NamedExoticComponent<
  React.ComponentProps<typeof Prepared>
> = MemoPrepared
const LazyPrepared = lazy(async () => ({ default: Prepared }))
const MemoLazy = memo(LazyPrepared)
const LazyMemo = lazy(async () => ({ default: MemoPrepared }))
const PreparedMemo = prepare({
  component: MemoInput,
  replaceProperty: 'source',
})
const PreparedLazy = prepare({
  component: LazyInput,
  replaceProperty: 'source',
})

const { useAppForm } = createFormHook({
  fieldComponents: {
    PropsOnly,
    MemoPrepared,
    LazyPrepared,
    MemoLazy,
    LazyMemo,
    PreparedMemo,
    PreparedLazy,
    InlineMemo: prepare({ component: memo(Input), replaceProperty: 'source' }),
    InlineLazy: prepare({
      component: lazy(async () => ({ default: Input })),
      replaceProperty: 'source',
    }),
    MemoInput,
    LazyInput,
  },
})

function WrappedFields() {
  const form = useAppForm({
    defaultValues: { name: '', count: 0, color: 'red' as 'red' | 'blue' },
  })
  return (
    <>
      <form.Field name="name">
        {(field) => (
          <>
            <Prepared source={null} label="Nullable" />
            <MemoPrepared source={undefined} label="Optional" />
            <LazyPrepared source={field} label="Name" />
            <MemoLazy source={field} label="Name" />
            <LazyMemo source={field} label="Name" />
            <PreparedMemo source={field} label="Name" />
            <PreparedLazy source={field} label="Name" />
            <Prepared label="Missing" />
            <MemoPrepared label="Missing" />
            <field.MemoPrepared label="Name" />
            <field.PropsOnly label="Name" />
            <field.LazyPrepared label="Name" />
            <field.MemoLazy label="Name" />
            <field.LazyMemo label="Name" />
            <field.PreparedMemo label="Name" />
            <field.PreparedLazy label="Name" />
            <field.InlineMemo label="Name" />
            <field.InlineLazy label="Name" />
            <field.MemoInput source={field} label="Name" />
            <field.LazyInput source={field} label="Name" />
            {/* @ts-expect-error the registered component supplies source */}
            <field.MemoLazy source={field} label="Name" />
            {/* @ts-expect-error other props are still required */}
            <field.InlineLazy />
          </>
        )}
      </form.Field>
      <form.Field name="count">
        {(field) => {
          expectTypeOf(field).not.toHaveProperty('MemoPrepared')
          expectTypeOf(field).not.toHaveProperty('PropsOnly')
          expectTypeOf(field).not.toHaveProperty('LazyPrepared')
          expectTypeOf(field).not.toHaveProperty('MemoLazy')
          expectTypeOf(field).not.toHaveProperty('LazyMemo')
          expectTypeOf(field).not.toHaveProperty('PreparedMemo')
          expectTypeOf(field).not.toHaveProperty('PreparedLazy')
          expectTypeOf(field).not.toHaveProperty('InlineMemo')
          expectTypeOf(field).not.toHaveProperty('InlineLazy')
          return <field.MemoInput label="Plain" />
        }}
      </form.Field>
      <form.Field name="color">
        {(field) => (
          <>
            {/* @ts-expect-error a plain component still checks the supplied field */}
            <field.LazyInput source={field} label="Color" />
            {/* @ts-expect-error the editor can write arbitrary strings */}
            <field.MemoPrepared label="Color" />
          </>
        )}
      </form.Field>
    </>
  )
}

void WrappedFields
