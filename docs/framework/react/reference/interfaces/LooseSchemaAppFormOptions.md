---
id: LooseSchemaAppFormOptions
title: LooseSchemaAppFormOptions
---

Defined in: [packages/react-form/src/AppForm/appFormOptions.public.ts:87](https://github.com/TanStack/form/blob/main/packages/react-form/src/AppForm/appFormOptions.public.ts#L87)

Options for `appFormOptions.looseSchema`. Defaults can omit properties
or use `null` or `undefined` even when the schema requires a value.

## Extends

- `LooseSchemaFormOptions`\<`TSchemaInput`, `TFormData`, `TValidatorConfig`, `TValidators`, `TSubmitReturn`, `TSubmitMeta`\>.`AppFormFieldComponents`\<`TLocalFields`\>

## Type Parameters

### TSchemaInput

`TSchemaInput`

Library-managed. Do not specify explicitly.

### TFormData

`TFormData` *extends* `Editable`\<`TSchemaInput`\>

Library-managed. Do not specify explicitly.

### TValidatorConfig

`TValidatorConfig` *extends* `unknown`[]

Library-managed. Do not specify explicitly.

### TValidators

`TValidators`

Library-managed. Do not specify explicitly.

### TSubmitReturn

`TSubmitReturn`

Library-managed. Do not specify explicitly.

### TSubmitMeta

`TSubmitMeta`

Library-managed. Do not specify explicitly.

### TLocalFields

`TLocalFields` *extends* 
  \| [`ReactComponentTree`](../type-aliases/ReactComponentTree.md)
  \| `undefined`

Library-managed. Do not specify explicitly.

## Properties

### fieldComponents?

```ts
optional fieldComponents?: TLocalFields;
```

Defined in: [packages/react-form/src/AppForm/appFormOptions.public.ts:42](https://github.com/TanStack/form/blob/main/packages/react-form/src/AppForm/appFormOptions.public.ts#L42)

Additional field components for forms created with these options.
Use top-level names distinct from those registered with `createFormHook`.
Registrations stay fixed for the lifetime of the form.

#### Example

```tsx
function BookingForm() {
  // Register a date picker just for this form.
  const form = useAppForm({
    defaultValues: { startDate: '' },
    fieldComponents: { DatePicker },
  })

  // Render the picker on the start date field.
  return (
    <form.Field name="startDate">
      {(field) => <field.DatePicker field={field} />}
    </form.Field>
  )
}
```

#### Inherited from

```ts
AppFormFieldComponents.fieldComponents
```
