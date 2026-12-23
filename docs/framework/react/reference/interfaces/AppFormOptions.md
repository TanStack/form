---
id: AppFormOptions
title: AppFormOptions
---

Defined in: [packages/react-form/src/AppForm/appFormOptions.public.ts:56](https://github.com/TanStack/form/blob/main/packages/react-form/src/AppForm/appFormOptions.public.ts#L56)

Options for `useAppForm`, `appFormOptions`, and `appFormOptions.strictSchema`.
Use `fieldComponents` to add controls for this form.

## Extends

- `FormOptions`\<`TFormData`, `TValidatorConfig`, `TValidators`, `TSubmitReturn`, `unknown`, `TSubmitMeta`\>.`AppFormFieldComponents`\<`TLocalFields`\>

## Type Parameters

### TFormData

`TFormData`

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
