import React from 'react'
import { expectTypeOf } from 'vitest'
import z from 'zod'
import { createFormHook, formOptions, getFormHookHelpers } from '../../../src'
import type { ReadonlyFormField, TanStackForm } from '../../../src'

function TextInput({ label }: { label: string }) {
  return <input aria-label={label} />
}

function DatePickerInput({ min }: { min: string }) {
  return <input type="date" min={min} />
}

function SubmitButton({ label }: { label: string }) {
  return <button type="submit">{label}</button>
}

const { useAppForm, appFormOptions } = createFormHook({
  fieldComponents: { TextInput },
  formComponents: { SubmitButton },
})

function ReusableSection({
  form,
}: {
  form: TanStackForm<typeof appFormOptions>
}) {
  return <form.SubmitButton label="Save" />
}

const plainOpts = formOptions({ defaultValues: { startDate: '' } })

export function InlineForm() {
  const form = useAppForm({
    ...plainOpts,
    fieldComponents: { DatePickerInput },
  })
  expectTypeOf(form).toExtend<TanStackForm<typeof plainOpts>>()

  return (
    <>
      <form.Field name="startDate">
        {(field) => (
          <>
            <field.TextInput label="Start date" />
            <field.DatePickerInput min="2026-01-01" />
            {/* @ts-expect-error the local component still requires min */}
            <field.DatePickerInput />
          </>
        )}
      </form.Field>
      <ReusableSection form={form} />
    </>
  )
}

const baseOpts = appFormOptions({
  defaultValues: { startDate: '' },
  onSubmitMeta: { draft: false },
  validators: [
    { run: ({ value, createOutput }) => createOutput(value.startDate.trim()) },
  ],
})

const sharedOpts = appFormOptions({
  ...baseOpts,
  fieldComponents: { DatePickerInput },
})

function SplitSection({ form }: { form: TanStackForm<typeof sharedOpts> }) {
  expectTypeOf(form).toExtend<TanStackForm<typeof baseOpts>>()

  return (
    <form.Field name="startDate">
      {(field) => {
        expectTypeOf(field.value).toEqualTypeOf<string>()
        return (
          <>
            <field.TextInput label="Start date" />
            <field.DatePickerInput min="2026-01-01" />
          </>
        )
      }}
    </form.Field>
  )
}

export function SharedForm() {
  const form = useAppForm(sharedOpts)

  return (
    <>
      <form.Field name="startDate">
        {(field) => {
          expectTypeOf(field.TextInput).toEqualTypeOf<typeof TextInput>()
          expectTypeOf(field.DatePickerInput).toEqualTypeOf<
            typeof DatePickerInput
          >()
          return null
        }}
      </form.Field>
      <SplitSection form={form} />
      <ReusableSection form={form} />
    </>
  )
}

export function UnextendedForm() {
  const form = useAppForm(baseOpts)

  return (
    <>
      <form.Field name="startDate">
        {(field) => {
          expectTypeOf(field).not.toHaveProperty('DatePickerInput')
          return <field.TextInput label="Start date" />
        }}
      </form.Field>
      {/* @ts-expect-error this section requires the local date picker */}
      <SplitSection form={form} />
    </>
  )
}

export function SharedFormWithSubmit() {
  const form = useAppForm({
    ...sharedOpts,
    onSubmit: ({ value, validatorOutputs, meta }) => {
      expectTypeOf(validatorOutputs).toEqualTypeOf<[string]>()
      expectTypeOf(meta).toEqualTypeOf<{ draft: boolean }>()
      expectTypeOf(value).toEqualTypeOf<{ startDate: string }>()
    },
  })

  return <SplitSection form={form} />
}

function TextValue({ field }: { field: ReadonlyFormField<string> }) {
  return field.value
}

function DateValue({ field }: { field: ReadonlyFormField<Date> }) {
  return field.value.toISOString()
}

const { fieldComponent } = getFormHookHelpers()

function AnyValue({ field }: { field: ReadonlyFormField }) {
  return String(field.value)
}

export function UnpreparedControl() {
  const prepared = {
    Value: fieldComponent.create({
      component: TextValue,
      replaceProperty: 'field',
    }),
  }
  const direct = { Value: AnyValue }
  const preparedForm = useAppForm({ ...plainOpts, fieldComponents: prepared })
  const directForm = useAppForm({ ...plainOpts, fieldComponents: direct })

  expectTypeOf(direct).toExtend<typeof prepared>()
  // @ts-expect-error AnyValue still requires the caller to pass field.
  const form: typeof preparedForm = directForm
  return <form.Field name="startDate">{(field) => <field.Value />}</form.Field>
}

export function IncompatibleControls() {
  const textOptions = appFormOptions({
    ...plainOpts,
    fieldComponents: {
      Value: fieldComponent.create({
        component: TextValue,
        replaceProperty: 'field',
      }),
    },
  })
  const form = useAppForm({
    ...plainOpts,
    fieldComponents: {
      Value: fieldComponent.create({
        component: DateValue,
        replaceProperty: 'field',
      }),
    },
  })
  // Both controls have empty props after binding, but DateValue requires a Date.
  expectTypeOf(form).not.toExtend<TanStackForm<typeof textOptions>>()
  return null
}

const { useAppForm: useValueForm } = createFormHook({
  fieldComponents: {
    TextValue: fieldComponent.create({
      component: TextValue,
      replaceProperty: 'field',
    }),
  },
})

export function FilteredFieldComponents() {
  const form = useValueForm({
    defaultValues: { name: '', startDate: new Date('2026-01-01') },
    fieldComponents: {
      DateValue: fieldComponent.create({
        component: DateValue,
        replaceProperty: 'field',
      }),
    },
  })

  return (
    <>
      <form.Field name="name">
        {(field) => {
          expectTypeOf(field).not.toHaveProperty('DateValue')
          return <field.TextValue />
        }}
      </form.Field>
      <form.Field name="startDate">
        {(field) => {
          expectTypeOf(field).not.toHaveProperty('TextValue')
          return <field.DateValue />
        }}
      </form.Field>
    </>
  )
}

const schema = z.object({ startDate: z.string() })
const strictOpts = appFormOptions.strictSchema(schema, {
  defaultValues: { startDate: '' },
  fieldComponents: { DatePickerInput },
})
const looseOpts = appFormOptions.looseSchema(schema, {
  defaultValues: { startDate: null },
  fieldComponents: { DatePickerInput },
})

export function SchemaForms() {
  const strict = useAppForm(strictOpts)
  const loose = useAppForm(looseOpts)

  return (
    <>
      <strict.Field name="startDate">
        {(field) => {
          expectTypeOf(field.value).toEqualTypeOf<string>()
          return <field.DatePickerInput min="2026-01-01" />
        }}
      </strict.Field>
      <loose.Field name="startDate">
        {(field) => {
          expectTypeOf(field.value).toEqualTypeOf<string | null>()
          return <field.DatePickerInput min="2026-01-01" />
        }}
      </loose.Field>
    </>
  )
}

const text = fieldComponent.create({
  component: TextValue,
  replaceProperty: 'field',
})

function OwnerValue({ owner }: { owner?: ReadonlyFormField<string> | null }) {
  return owner?.value
}

const owner = fieldComponent.create({
  component: OwnerValue,
  replaceProperty: 'owner',
})

export function SameComponent() {
  const direct = useAppForm({
    ...plainOpts,
    fieldComponents: { Value: TextValue },
  })
  const prepared = useAppForm({
    ...plainOpts,
    fieldComponents: { Value: text },
  })
  const broad = useAppForm({
    ...plainOpts,
    fieldComponents: { Value: AnyValue },
  })
  // @ts-expect-error Direct components must agree on the field prop too.
  void (broad satisfies typeof direct)
  // @ts-expect-error Only the prepared component receives the field.
  const missingInjection: typeof prepared = direct
  // @ts-expect-error The prepared component supplies the field itself.
  const unexpectedInjection: typeof direct = prepared
  // @ts-expect-error Passing Field alone must preserve the same distinction.
  const Field: typeof prepared.Field = direct.Field
  return (
    <>
      <missingInjection.Field name="startDate">
        {(field) => <field.Value />}
      </missingInjection.Field>
      <unexpectedInjection.Field name="startDate">
        {(field) => <field.Value field={field} />}
      </unexpectedInjection.Field>
      <Field name="startDate">{(field) => <field.Value />}</Field>
    </>
  )
}

export function EquivalentControls() {
  const options = appFormOptions({
    ...plainOpts,
    fieldComponents: { Value: text },
  })
  const form = useAppForm({ ...plainOpts, fieldComponents: { Value: owner } })
  const section: TanStackForm<typeof options> = form
  const equivalent: typeof form = section
  return (
    <equivalent.Field name="startDate">
      {(field) => <field.Value />}
    </equivalent.Field>
  )
}

function LabelledValue({
  field,
  label,
}: {
  field: ReadonlyFormField<string>
  label: string
}) {
  return label + field.value
}

export function InvariantControls() {
  const narrow = useAppForm({ ...plainOpts, fieldComponents: { Value: text } })
  const broad = useAppForm({
    ...plainOpts,
    fieldComponents: {
      Value: fieldComponent.create({
        component: AnyValue,
        replaceProperty: 'field',
      }),
    },
  })
  const labelled = useAppForm({
    ...plainOpts,
    fieldComponents: {
      Value: fieldComponent.create({
        component: LabelledValue,
        replaceProperty: 'field',
      }),
    },
  })
  // @ts-expect-error Both fields accept strings, but only one accepts dates.
  void (broad satisfies typeof narrow)
  // @ts-expect-error The two controls must agree on the label requirement.
  void (narrow satisfies typeof labelled)
  return null
}

const { namespace } = getFormHookHelpers().formHook
const { useAppForm: useNestedForm } = createFormHook({
  formComponents: { SubmitButton },
  fieldComponents: {
    TextInput,
    inputs: namespace({ dates: namespace({ Value: text }) }),
  },
})

export function NestedControls() {
  const base = useNestedForm(plainOpts)
  const extended = useAppForm({
    ...plainOpts,
    fieldComponents: {
      inputs: namespace({
        dates: namespace({ Value: owner, DatePickerInput }),
      }),
    },
  })
  const section: typeof base = extended
  const Field: typeof base.Field = extended.Field
  // @ts-expect-error The base section has no date picker.
  void (base satisfies typeof extended)
  // @ts-expect-error Field also requires the nested components.
  void (base.Field satisfies typeof extended.Field)
  return (
    <>
      <section.Field name="startDate">
        {(field) => <field.inputs.dates.Value />}
      </section.Field>
      <Field name="startDate">{(field) => <field.inputs.dates.Value />}</Field>
    </>
  )
}

function GenericValue<T extends string>({
  field,
}: {
  field: ReadonlyFormField<T>
}): string {
  return field.value
}

class ValueDefinition extends fieldComponent.generic({
  component: GenericValue,
  replaceProperty: 'field',
}) {
  component = this.define(this.input<this['value']>)
}

class TodayDefinition extends ValueDefinition {
  declare readonly value: 'today'
}

export function GenericControls() {
  const generic = useAppForm({
    ...plainOpts,
    fieldComponents: { Value: ValueDefinition.createComponent() },
  })
  const today = useAppForm({
    ...plainOpts,
    fieldComponents: { Value: TodayDefinition.createComponent() },
  })
  const prepared = useAppForm({
    ...plainOpts,
    fieldComponents: { Value: text },
  })
  const direct = useAppForm({
    ...plainOpts,
    fieldComponents: { Value: GenericValue },
  })
  // @ts-expect-error The specialization must match even in the narrower direction.
  void (today satisfies typeof generic)
  // @ts-expect-error Ordinary prepared components have no specialization.
  void (prepared satisfies typeof generic)
  // @ts-expect-error Direct registration does not specialize or inject the field.
  void (direct satisfies typeof generic)
  return null
}
