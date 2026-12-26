import React, { lazy, memo } from 'react'
import { expectTypeOf } from 'vitest'
import { createFormHook, getFormHookHelpers } from '../../../src'
import type { ReactFormField } from '../../../src'

function Input(props: {
  source?: ReactFormField<string> | null
  label: string
}) {
  return props.label
}

const { fieldComponent } = getFormHookHelpers()
const prepare = fieldComponent.strict()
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

// @ts-expect-error the selected key must still be a field prop
prepare({ component: memo(Input), replaceProperty: 'label' })
fieldComponent.strict<number>()({
  component: lazy(async () => ({ default: Input })),
  // @ts-expect-error an explicit number cannot be injected into a string field prop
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
    BrandedMemo: prepare({ component: MemoInput }),
    BrandedLazy: prepare({ component: LazyInput }),
    MemoBranded: memo(prepare({ component: Input })),
    LazyBranded: lazy(async () => ({ default: prepare({ component: Input }) })),
    LooseMemo: memo(
      fieldComponent.loose()({
        component: Input,
        replaceProperty: 'source',
      }),
    ),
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
            {/* @ts-expect-error direct calls require even an originally optional prop */}
            <Prepared label="Missing" />
            {/* @ts-expect-error memo preserves the required prop */}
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
            <field.BrandedMemo source={field} label="Name" />
            <field.BrandedLazy source={field} label="Name" />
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
          expectTypeOf(field).not.toHaveProperty('BrandedMemo')
          expectTypeOf(field).not.toHaveProperty('BrandedLazy')
          expectTypeOf(field).not.toHaveProperty('MemoBranded')
          expectTypeOf(field).not.toHaveProperty('LazyBranded')
          expectTypeOf(field).not.toHaveProperty('LooseMemo')
          return null
        }}
      </form.Field>
      <form.Field name="color">
        {(field) => (
          <>
            <field.LooseMemo label="Color" />
            {/* @ts-expect-error strict matching excludes a narrower field */}
            <field.MemoPrepared label="Color" />
          </>
        )}
      </form.Field>
    </>
  )
}

void WrappedFields
