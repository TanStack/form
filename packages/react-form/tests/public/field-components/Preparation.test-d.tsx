import React, { lazy, memo } from 'react'
import { expectTypeOf } from 'vitest'
import { createFormHook, getFormHookHelpers } from '../../../src'
import type { FormField, ReadonlyFormField } from '../../../src'

const { fieldComponent, formHook } = getFormHookHelpers()
const { create } = fieldComponent

function Range(props: {
  start: FormField<string | null, string>
  end?: ReadonlyFormField<string> | null
  label: string
}) {
  return props.label
}

const Start = create({ component: Range, replaceProperty: 'start' })
const End = create({ component: Range, replaceProperty: 'end' })
// @ts-expect-error a label is not a field
create({ component: Range, replaceProperty: 'label' })
// @ts-expect-error missing property
create({ component: Range, replaceProperty: 'field' })

declare const symbol: unique symbol
declare function Props(props: {
  field: FormField<any>
  structural: Pick<ReadonlyFormField, keyof ReadonlyFormField>
  1: ReadonlyFormField
  [symbol]: ReadonlyFormField
  unchecked: any
  unknown: unknown
  impossible: never
  empty?: null
  partial: { value: string }
  mixed: ReadonlyFormField | string
}): null

create({ component: Props, replaceProperty: 'field' })
create({ component: Props, replaceProperty: 'structural' })
// @ts-expect-error even field requires an explicit property name
create({ component: Props })
// @ts-expect-error numeric key
create({ component: Props, replaceProperty: 1 })
// @ts-expect-error symbol key
create({ component: Props, replaceProperty: symbol })
// @ts-expect-error bare any
create({ component: Props, replaceProperty: 'unchecked' })
// @ts-expect-error unknown
create({ component: Props, replaceProperty: 'unknown' })
// @ts-expect-error never
create({ component: Props, replaceProperty: 'impossible' })
// @ts-expect-error nullish only
create({ component: Props, replaceProperty: 'empty' })
// @ts-expect-error a value alone does not make a field
create({ component: Props, replaceProperty: 'partial' })
// @ts-expect-error every non-nullish member must be a field
create({ component: Props, replaceProperty: 'mixed' })

declare function Variant(
  props:
    | {
        kind: 'a'
        source: FormField<number>
        first: ReadonlyFormField
        second: ReadonlyFormField
      }
    | { kind: 'b'; source?: FormField<string>; first: null },
): null
create({ component: Variant, replaceProperty: 'source' })
// @ts-expect-error null only in one branch
create({ component: Variant, replaceProperty: 'first' })
// @ts-expect-error missing in one branch
create({ component: Variant, replaceProperty: 'second' })

function Choice<T extends string>(props: {
  field: ReadonlyFormField<T>
  value: NoInfer<T>
  onPick: (value: NoInfer<T>) => void
}) {
  return props.value
}

const Prepared = create({ component: Choice, replaceProperty: 'field' })
declare const language: ReadonlyFormField<'en' | 'fr'>
// @ts-expect-error a reader cannot provide the writes required by start
const readOnly = <Start start={language} label="Range" />
const choice = (
  <Prepared
    field={language}
    value="en"
    onPick={(value) => {
      expectTypeOf(value).toEqualTypeOf<'en' | 'fr'>()
    }}
  />
)
// @ts-expect-error preparation must not introduce a broader overload
const invalid = <Prepared field={language} value="de" onPick={() => {}} />

const Memo = memo(Start)
const PropsOnly: React.NamedExoticComponent<
  React.ComponentProps<typeof Start>
> = Memo
const Lazy = lazy(async () => ({ default: Memo }))
const { useAppForm } = createFormHook({
  fieldComponents: {
    Range,
    Start,
    End,
    PropsOnly,
    nested: formHook.namespace({ Lazy, Memo }),
    InlineMemo: create({ component: memo(Range), replaceProperty: 'start' }),
    InlineLazy: create({
      component: lazy(async () => ({ default: Range })),
      replaceProperty: 'start',
    }),
  },
})

export function Preparation() {
  const form = useAppForm({
    defaultValues: { name: '', count: 0 },
    fieldComponents: { Local: Start },
  })
  return (
    <>
      <form.Field name="count">
        {(field) => {
          expectTypeOf(field.Range).toEqualTypeOf<typeof Range>()
          expectTypeOf(field).not.toHaveProperty('End')
          expectTypeOf(field).not.toHaveProperty('Local')
          expectTypeOf(field).not.toHaveProperty('PropsOnly')
          expectTypeOf(field.nested).not.toHaveProperty('Lazy')
          expectTypeOf(field.nested).not.toHaveProperty('Memo')
          expectTypeOf(field).not.toHaveProperty('InlineMemo')
          expectTypeOf(field).not.toHaveProperty('InlineLazy')
          return null
        }}
      </form.Field>
      <form.Field name="name">
        {(field) => {
          expectTypeOf<
            React.ComponentProps<typeof field.PropsOnly>
          >().toEqualTypeOf<{
            end?: ReadonlyFormField<string> | null
            label: string
          }>()
          return (
            <>
              <Start start={field} label="Range" />
              <End start={field} label="Range" />
              <End start={field} end={null} label="Range" />
              <End start={field} end={undefined} label="Range" />
              {/* @ts-expect-error direct rendering still requires start */}
              <Start label="Range" />
              <field.Range start={field} label="Plain" />
              {/* @ts-expect-error plain components keep all props */}
              <field.Range label="Plain" />
              <field.Start end={field} label="Start" />
              <field.End start={field} label="End" />
              {/* @ts-expect-error the other field is still required */}
              <field.End label="End" />
              <field.nested.Lazy label="Lazy" />
              <field.nested.Memo label="Memo" />
              <field.Local label="Local" />
              <field.InlineMemo label="Memo" />
              <field.InlineLazy label="Lazy" />
              {/* @ts-expect-error the registered field supplies start */}
              <field.nested.Lazy start={field} label="Lazy" />
            </>
          )
        }}
      </form.Field>
    </>
  )
}

// @ts-expect-error memo preserves the label type
create({ component: memo(Range), replaceProperty: 'label' })
create({
  component: lazy(async () => ({ default: Range })),
  // @ts-expect-error lazy preserves the label type
  replaceProperty: 'label',
})

class ChoiceDefinition extends fieldComponent.generic({
  component: Choice,
  replaceProperty: 'field',
}) {
  component = this.define(this.input<this['value']>)
}

const GenericChoice = ChoiceDefinition.createComponent()
const MemoChoice: React.NamedExoticComponent<
  React.ComponentProps<typeof GenericChoice>
> = memo(GenericChoice)
const { useAppForm: useLanguageForm } = createFormHook({
  fieldComponents: {
    MemoChoice,
    LazyChoice: lazy(async () => ({ default: MemoChoice })),
  },
})

export function WrappedChoices() {
  const defaultValues: { language: 'en' | 'fr' } = { language: 'en' }
  const form = useLanguageForm({ defaultValues })
  return (
    <form.Field name="language">
      {(field) => (
        <>
          <field.MemoChoice
            value="fr"
            onPick={(value) => {
              expectTypeOf(value).toEqualTypeOf<'en' | 'fr'>()
            }}
          />
          <field.LazyChoice value="en" onPick={() => {}} />
          {/* @ts-expect-error the wrapped choice still uses the field's language codes */}
          <field.LazyChoice value="de" onPick={() => {}} />
        </>
      )}
    </form.Field>
  )
}
