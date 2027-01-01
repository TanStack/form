---
name: splitting-forms
description: Use when splitting a large React TanStack Form into smaller
  components, typing form props for extracted sections, or extracting reusable
  controls by field value type.
metadata:
  purpose: Split a React form into typed sections and reusable value-specific controls while keeping one form instance.
  type: framework
  framework: React
  library: '@tanstack/react-form'
  library_version: '2.0.0-alpha.5'
requires: []
sources:
  - TanStack/form:INVARIANTS.md
  - TanStack/form:docs/overview.md
  - TanStack/form:docs/splitting-forms.md
  - TanStack/form:docs/framework/react/guides/ui-libraries.md
  - TanStack/form:docs/framework/react/guides/splitting-forms.md
  - TanStack/form:docs/framework/react/guides/form-components.md
  - TanStack/form:docs/framework/react/guides/handling-submissions.md
  - TanStack/form:examples/react/basic-splitting-form/src/*
  - TanStack/form:examples/react/large-form/src/features/people/shared-form.tsx
  - TanStack/form:examples/react/ui-integration-shadcn/src/app/booking/shared-form.tsx
  - TanStack/form:examples/react/ui-integration-dnd-kit/src/twoLists/index.tsx
  - TanStack/form:packages/form-core/src/FieldApi/FieldApi.public.ts
  - TanStack/form:packages/form-core/src/FormGroupApi/FormGroupApi.public.ts
  - TanStack/form:packages/form-core/src/types.lib.ts
  - TanStack/form:packages/form-core/src/validation/state.public.ts
  - TanStack/form:packages/react-form/src/index.ts
  - TanStack/form:packages/react-form/src/types.public.ts
  - TanStack/form:packages/react-form/src/ReactForm/formApiTypes.public.ts
  - TanStack/form:packages/react-form/src/ReactForm/Components.public.ts
  - TanStack/form:packages/react-form/src/AppForm/createFormHook.public.ts
  - TanStack/form:packages/react-form/src/AppForm/appFormOptions.public.ts
  - TanStack/form:packages/react-form/tests/public/field-components/PerFormFieldComponents.test-d.tsx
  - TanStack/form:packages/react-form/tests/public/form-components/RegisteredComponents.test-d.tsx
  - TanStack/form:packages/react-form/tests/any-api-assignability.test-d.tsx
  - TanStack/form:packages/react-form/tests/public/field-state/FieldOwners.test-d.tsx
  - TanStack/form:packages/react-form/tests/public/form-options/SharedSubmitErrors.test-d.tsx
  - TanStack/form:packages/react-form/tests/public/shared-form/WithValidators.test-d.tsx
  - TanStack/form:packages/react-form/tests/public/submission-handling/SubmitMetadata.test-d.tsx
  - TanStack/form:packages/react-form/tests/public/validation-errors/CustomFormErrors.test-d.tsx
---

Keep form creation in the parent and pass that form to extracted sections through typed props. Pass individual fields to reusable controls by their value type. This workflow is self-contained; no other skill is required.

Prefer these explicit props when splitting a large form. TypeScript checks the form or field passed at each component boundary. [Form context](../form-context/SKILL.md) is an alternative when deeply nested descendants need access without passing props through intermediate components, but it is less type safe: TypeScript cannot verify that a typed hook is rendered under a compatible provider.

## Share the options and form type

Define reusable options at module scope with `formOptions`, then derive the section's form prop with `TanStackForm<typeof options>`.

```ts
// shared-form.ts
import { formOptions } from '@tanstack/react-form'
import type { TanStackForm } from '@tanstack/react-form'

export const profileOptions = formOptions({
  defaultValues: {
    name: '',
    address: { street: '', city: '' },
  },
})

export type ProfileForm = TanStackForm<typeof profileOptions>
```

`ProfileForm` retains this form's field paths and value types. Keep the options and type in a shared module so sections can import their contract without importing the parent component.

When present, always define `defaultValues`, `validators`, and `onSubmitMeta` in the shared options. These determine the form's inferred value, validation, and submission metadata types. Other options can be defined either in the shared options or where the form is created. Local options can still override the shared defaults with loaded values of the same shape.

## Extract a control by value type

Use `FormField<T>` when a control needs to read and update one value type at any field path. No component registration or context is needed.

```tsx
// TextField.tsx
import type { FormField } from '@tanstack/react-form'

export function TextField({
  field,
  label,
}: {
  field: FormField<string>
  label: string
}) {
  return (
    <label>
      {label}
      <input
        name={field.name}
        value={field.value}
        onChange={(event) => field.handleChange(event.target.value)}
        onBlur={field.handleBlur}
      />
    </label>
  )
}
```

`FormField<string>` preserves the string value for reads and updates while erasing error types and owning form types. Keep logic that needs those specific types at the concrete field or form boundary. A number-valued field cannot be passed to this text control.

Field and form-group APIs expose `name` as `string`, including concrete fields and groups. Field creation still checks the supplied path and infers its value type. Use known paths or typed path expressions when rendering subfields; `field.name` does not retain a literal path type.

## Pass the existing form into sections

Sections render fields from the received form. They do not call `useForm` themselves.

```tsx
// AddressFields.tsx
import { TextField } from './TextField'
import type { ProfileForm } from './shared-form'

export function AddressFields({ form }: { form: ProfileForm }) {
  return (
    <fieldset>
      <legend>Address</legend>
      <form.Field name="address.street">
        {(field) => <TextField field={field} label="Street" />}
      </form.Field>
      <form.Field name="address.city">
        {(field) => <TextField field={field} label="City" />}
      </form.Field>
    </fieldset>
  )
}
```

The parent owns defaults, submission, and reset. Create its form once and pass that same instance to each section.

```tsx
// ProfileEditor.tsx
import { useForm } from '@tanstack/react-form'
import { AddressFields } from './AddressFields'
import { TextField } from './TextField'
import { profileOptions } from './shared-form'

export function ProfileEditor() {
  const form = useForm({
    ...profileOptions,
    onSubmit: ({ value }) => console.log(value),
  })

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        event.stopPropagation()
        void form.handleSubmit().catch(console.error)
      }}
    >
      <form.Field name="name">
        {(field) => <TextField field={field} label="Name" />}
      </form.Field>
      <AddressFields form={form} />
      <button type="submit">Save</button>
      <button type="button" onClick={() => form.reset()}>
        Reset
      </button>
    </form>
  )
}
```

Mount one `form.Field` per path. A field can unmount before its form, but must not outlive it. If several controls edit the same value, pass them the same `field` from the render prop. Passing the form prop alone does not subscribe a section to arbitrary form state. When a section displays a preview or status, read [subscriptions](../subscriptions/SKILL.md) and subscribe where that output is rendered.

## Preserve the shared options contract

If the application already uses `useAppForm`, keep that hook and derive the type from its `appFormOptions`. If you register controls just for this form, put them all in `fieldComponents` in the shared options, even when a section uses only the hook's controls. Controls added only at the parent's `useAppForm` call are missing from that type.

If two forms register a control under the same name, make sure they agree on field injection, value types, and required props.

Use `TanStackForm<typeof appFormOptions>` (the helper itself) for a component that only needs shared form components such as `form.SubmitButton`. Forms from that hook can have different field controls, so this type does not require a particular field component map. Read [app forms](../app-forms/SKILL.md) when registering controls or sharing application defaults; ordinary component extraction does not require a registry.

`TanStackForm<typeof options>` preserves the metadata accepted by `handleSubmit`. Include a typed `onSubmitMeta` default in those shared options when sections submit different actions. Omitting it gives the shared form an `undefined` metadata type; adding metadata only in the parent does not update that shared contract. Load `@tanstack/form-core#form-options` for metadata defaults and per-attempt overrides.

When shared options omit `onSubmit`, `TanStackForm<typeof options>` allows a handler to be supplied when the form is created with `useForm` or `useAppForm`. Its field errors can therefore include basic `ValidationIssue` objects even when the shared validators return custom properties. Narrow errors before reading those properties, or include the handler in shared options when descendants need its inferred error type.

For schema helpers and default-value inference, load `@tanstack/form-core#form-options` through Intent.

## Avoid losing the component's contract

- Keep `useForm` in the parent. Creating another form inside a section gives it separate values and a separate submission lifecycle, so the parent no longer owns all edits.
- Use `TanStackForm<typeof options>` for sections that read known field paths. Bare `TanStackForm` defaults to `any`; reserve it for controls that only need general operations or status.
- Use `ReadonlyFormField` from `@tanstack/react-form` for an error display that accepts any field. Use `ReadonlyFormField<string>` for a character counter. For editors that write only some of the values they read, see `FormField<TRead, TWrite>` in `@tanstack/form-core#form-options`.
- Let form creation and options helpers infer their library-managed generic arguments. The utility type arguments shown here describe component props; they do not replace inference at those calls.

The [splitting guide](https://github.com/TanStack/form/blob/alpha/docs/framework/react/guides/splitting-forms.md), [form types](https://github.com/TanStack/form/blob/alpha/packages/react-form/src/types.public.ts) and [field types](https://github.com/TanStack/form/blob/alpha/packages/form-core/src/FieldApi/FieldApi.public.ts) establish these contracts for v2.0.0-alpha.3.

When a section must work across different parent form shapes or field paths, read [field groups](../field-groups/SKILL.md). When sections need independent wizard-step validation and submission, read [form groups](../form-groups/SKILL.md).

## Check the split form

Edit fields in different sections and confirm the parent submits all edited values. Reset from the parent and confirm every section returns to its defaults. Check that unknown field paths, incompatible form props, and a number field passed to `TextField` fail type checking. If an edit does not reach the parent, check that the section receives the existing form and renders its fields.
