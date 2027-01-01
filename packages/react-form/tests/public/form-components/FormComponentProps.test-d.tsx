import React from 'react'
import { expectTypeOf } from 'vitest'
import { createFormHook, formOptions, getFormHookHelpers } from '../../../src'
import type {
  AnyFormApi,
  DefaultReactFormComponentMap,
  FormApi,
  InferredFormApi,
  ReactComponentTree,
  ScopedErrorTypes,
  TanStackForm,
} from '../../../src'

function CoreForm({
  label,
}: {
  owner: AnyFormApi
  label: string
  disabled?: boolean
}) {
  return label
}

function ErasedReactForm(_props: { form: TanStackForm }) {
  return null
}

function OptionalForm(_props: { form?: AnyFormApi }) {
  return null
}

function NullableForm(_props: { form: TanStackForm | null }) {
  return null
}

function BroadErrors(_props: { form: FormApi<any, ScopedErrorTypes, any> }) {
  return null
}

function TwoFormProps(_props: { owner: AnyFormApi; other: TanStackForm }) {
  return null
}

function AnyProps(_props: any) {
  return null
}

function OrdinaryFormProps(_props: { form: string; owner?: string }) {
  return null
}

function OrdinarySymbolProps(
  _props: Record<symbol, FormApi<{ name: string }, any>>,
) {
  return null
}

function Notice<T>({
  value,
  onSelect,
}: {
  value: T
  onSelect: (value: T) => void
}) {
  onSelect(value)
  return null
}

const { formComponent } = getFormHookHelpers()
formComponent.create<typeof CoreForm, 'label'>({
  component: CoreForm,
  // @ts-expect-error a non-form prop cannot receive a form API, even with explicit generics
  replaceProperty: 'label',
})

const coreFormOptions = {
  component: CoreForm,
  replaceProperty: 'owner' as const,
}
const Registration = formComponent.create(coreFormOptions)
const invalidFormOptions = {
  component: CoreForm,
  replaceProperty: 'label' as const,
}
// @ts-expect-error a replacement supplied through a variable must accept a form API
formComponent.create(invalidFormOptions)
const registry = {
  CoreForm: Registration,
  Notice,
  AnyProps,
  WrappedAnyProps: formComponent.create({
    component: AnyProps,
    replaceProperty: 'anyKey',
  }),
  OrdinaryFormProps,
  OrdinarySymbolProps,
  TanStackForm: formComponent.create({
    replaceProperty: 'form',
    component: ErasedReactForm,
  }),
  OptionalForm: formComponent.create({
    component: OptionalForm,
    replaceProperty: 'form',
  }),
  NullableForm: formComponent.create({
    component: NullableForm,
    replaceProperty: 'form',
  }),
  BroadErrors: formComponent.create({
    component: BroadErrors,
    replaceProperty: 'form',
  }),
  SelectOwner: formComponent.create({
    component: TwoFormProps,
    replaceProperty: 'owner',
  }),
  SelectOther: formComponent.create({
    component: TwoFormProps,
    replaceProperty: 'other',
  }),
  MemoForm: formComponent.create({
    component: React.memo(ErasedReactForm),
    replaceProperty: 'form',
  }),
  MemoPrepared: React.memo(
    formComponent.create({ component: CoreForm, replaceProperty: 'owner' }),
  ),
  LazyForm: formComponent.create({
    component: React.lazy(() => Promise.resolve({ default: ErasedReactForm })),
    replaceProperty: 'form',
  }),
  LazyPrepared: React.lazy(() => Promise.resolve({ default: Registration })),
  MemoLazyPrepared: React.memo(
    React.lazy(() => Promise.resolve({ default: Registration })),
  ),
  LazyMemoPrepared: React.lazy(() =>
    Promise.resolve({ default: React.memo(Registration) }),
  ),
} satisfies ReactComponentTree

const hooks = createFormHook({ fieldComponents: {}, formComponents: registry })
const specificOptions = formOptions({ defaultValues: { name: '' } })

function SpecificCore(_props: { form: FormApi<{ name: string }, any> }) {
  return null
}

function SpecificReact(_props: {
  form: InferredFormApi<
    FormApi<{ name: string }, any, undefined>,
    DefaultReactFormComponentMap
  >
}) {
  return null
}

function SpecificOptions(_props: {
  form: TanStackForm<typeof specificOptions>
}) {
  return null
}

function SpecificErrors(_props: {
  form: FormApi<
    any,
    ScopedErrorTypes<{ message: string; code: 'specific' }, never>,
    any
  >
}) {
  return null
}

function NonForm(_props: {
  value: { state: { values: any } }
  any: any
  unknown: unknown
  label: string
}) {
  return null
}

// @ts-expect-error concrete core form values cannot be required
formComponent.create({ component: SpecificCore, replaceProperty: 'form' })
// @ts-expect-error concrete React form values cannot be required
formComponent.create({ component: SpecificReact, replaceProperty: 'form' })
// @ts-expect-error options objects describe a concrete form
formComponent.create({ component: SpecificOptions, replaceProperty: 'form' })
// @ts-expect-error specific validation errors cannot be required
formComponent.create({ component: SpecificErrors, replaceProperty: 'form' })
// @ts-expect-error a state property alone does not establish a form API
formComponent.create({ component: NonForm, replaceProperty: 'value' })
// @ts-expect-error plain any provides no evidence of a form API
formComponent.create({ component: NonForm, replaceProperty: 'any' })
// @ts-expect-error inline memo inference must still reject a plain any prop
formComponent.create({ component: React.memo(NonForm), replaceProperty: 'any' })
// @ts-expect-error unknown provides no evidence of a form API
formComponent.create({ component: NonForm, replaceProperty: 'unknown' })
// @ts-expect-error a non-form prop cannot receive a form API
formComponent.create({ component: NonForm, replaceProperty: 'label' })
// @ts-expect-error the selected prop must exist
formComponent.create({ component: CoreForm, replaceProperty: 'missing' })
// @ts-expect-error the prop key is required
formComponent.create({ component: CoreForm })
// @ts-expect-error the component and prop key are required
formComponent.create()

function FormComponentProps() {
  const form = hooks.useAppForm({ defaultValues: { name: '' } })
  const other = hooks.useAppForm({ defaultValues: { count: 1 } })

  expectTypeOf(form.state.values).toEqualTypeOf<{ name: string }>()
  expectTypeOf<React.ComponentProps<typeof form.CoreForm>>().toEqualTypeOf<{
    label: string
    disabled?: boolean
  }>()
  expectTypeOf<React.ComponentProps<typeof form.MemoPrepared>>().toEqualTypeOf<{
    label: string
    disabled?: boolean
  }>()
  expectTypeOf<React.ComponentProps<typeof form.LazyPrepared>>().toEqualTypeOf<{
    label: string
    disabled?: boolean
  }>()

  return (
    <>
      <Registration owner={form} label="Save" />
      {/* @ts-expect-error standalone calls require the selected owner */}
      <Registration label="Save" />
      {/* @ts-expect-error standalone calls still require a label */}
      <Registration owner={form} />
      <registry.OptionalForm />
      <registry.OptionalForm form={form} />
      <registry.NullableForm form={null} />
      <registry.SelectOwner owner={form} other={other} />
      {/* @ts-expect-error both form props are required directly */}
      <registry.SelectOwner other={other} />
      <registry.MemoForm form={form} />
      <registry.LazyForm form={form} />
      <registry.MemoPrepared owner={form} label="Memo" />
      <registry.LazyPrepared owner={form} label="Lazy" />
      <registry.MemoLazyPrepared owner={form} label="Memo lazy" />
      <registry.LazyMemoPrepared owner={form} label="Lazy memo" />
      {/* @ts-expect-error memo preserves the required owner */}
      <registry.MemoPrepared label="Memo" />
      {/* @ts-expect-error lazy preserves the required owner */}
      <registry.LazyPrepared label="Lazy" />
      <form.CoreForm label="Save" />
      <other.CoreForm label="Save other shape" disabled />
      <form.TanStackForm />
      <form.OptionalForm />
      <form.NullableForm />
      <form.BroadErrors />
      <form.SelectOwner other={form} />
      <form.SelectOther owner={form} />
      {/* @ts-expect-error other form props remain required */}
      <form.SelectOwner />
      {/* @ts-expect-error only the selected form prop is omitted */}
      <form.SelectOther />
      <form.MemoForm />
      <form.LazyForm />
      <form.MemoPrepared label="Memo" disabled />
      <form.LazyPrepared label="Lazy" />
      <form.MemoLazyPrepared label="Memo lazy" />
      <form.LazyMemoPrepared label="Lazy memo" />
      <form.AnyProps anything="Ordinary any props" />
      <form.WrappedAnyProps anything="Wrapped any props" />
      <form.OrdinaryFormProps form="Caller form" owner="Caller owner" />
      <form.OrdinarySymbolProps />
      {/* @ts-expect-error ordinary form props remain required */}
      <form.OrdinaryFormProps />
      <form.Notice
        value={1}
        onSelect={(value) => expectTypeOf(value).toEqualTypeOf<number>()}
      />
      {/* @ts-expect-error remaining required props stay required */}
      <form.CoreForm />
      {/* @ts-expect-error memo outside preparation preserves required props */}
      <form.MemoPrepared />
      {/* @ts-expect-error lazy outside preparation preserves required props */}
      <form.LazyPrepared />
      {/* @ts-expect-error memo outside preparation omits the selected form prop */}
      <form.MemoPrepared label="Save" owner={form} />
      {/* @ts-expect-error lazy outside preparation omits the selected form prop */}
      <form.LazyPrepared label="Save" owner={form} />
      {/* @ts-expect-error the injected prop is omitted from consumer props */}
      <form.CoreForm owner={form} label="Save" />
      {/* @ts-expect-error optional injected props are omitted too */}
      <form.OptionalForm form={form} />
      {/* @ts-expect-error nullable injected props are omitted too */}
      <form.NullableForm form={null} />
    </>
  )
}

void FormComponentProps
