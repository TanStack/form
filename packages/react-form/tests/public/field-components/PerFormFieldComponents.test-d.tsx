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
