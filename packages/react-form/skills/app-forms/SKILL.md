---
name: app-forms
description: Use when registering field controls for one React TanStack Form or
  building a shared application hook with reusable field and form components,
  generic field controls, namespaces, injected props, or shared defaults.
metadata:
  purpose: Register reusable typed React controls and shared defaults through an application form hook.
  type: framework
  framework: React
  library: '@tanstack/react-form'
  library_version: '2.0.0-alpha.5'
requires: []
sources:
  - TanStack/form:INVARIANTS.md
  - TanStack/form:docs/framework/react/guides/default-options.md
  - TanStack/form:docs/framework/react/guides/field-components.md
  - TanStack/form:docs/framework/react/guides/form-components.md
  - TanStack/form:packages/form-core/src/defaultOptions.public.ts
  - TanStack/form:packages/form-core/src/defaultOptions.lib.ts
  - TanStack/form:packages/form-core/src/FieldApi/FieldApi.lib.ts
  - TanStack/form:packages/form-core/src/FieldApi/FieldApi.public.ts
  - TanStack/form:packages/form-core/src/FieldApi/fieldOptions.lib.ts
  - TanStack/form:packages/form-core/src/FormApi/FormApi.lib.ts
  - TanStack/form:packages/form-core/src/FormApi/FormApi.public.ts
  - TanStack/form:packages/form-core/src/FormApi/formOptions.lib.ts
  - TanStack/form:packages/form-core/src/FormApi/formOptions.public.ts
  - TanStack/form:packages/form-core/src/FormGroupApi/FormGroupApi.lib.ts
  - TanStack/form:packages/form-core/src/FormGroupApi/FormGroupApi.public.ts
  - TanStack/form:packages/form-core/src/pipeline/listeners/listeners.public.ts
  - TanStack/form:packages/form-core/src/validation/state.public.ts
  - TanStack/form:packages/react-form/src/AppForm/createFormHook.public.ts
  - TanStack/form:packages/react-form/src/AppForm/appFormOptions.public.ts
  - TanStack/form:packages/react-form/src/utils.lib.ts
  - TanStack/form:packages/react-form/src/AppForm/initializeAppForm.lib.ts
  - TanStack/form:packages/react-form/src/AppForm/ReactAppFormApi.lib.ts
  - TanStack/form:packages/react-form/src/AppForm/componentMap.public.ts
  - TanStack/form:packages/react-form/src/AppForm/helpers/getFormHookHelpers.public.ts
  - TanStack/form:packages/react-form/src/AppForm/helpers/fieldComponent.lib.ts
  - TanStack/form:packages/react-form/src/ReactForm/Components.public.ts
  - TanStack/form:packages/react-form/src/AppForm/fieldComponentBindings.lib.tsx
  - TanStack/form:packages/react-form/src/AppForm/Field.lib.tsx
  - TanStack/form:packages/react-form/src/AppForm/FormGroup.lib.tsx
  - TanStack/form:packages/react-form/src/AppForm/helpers/fieldComponent.public.ts
  - TanStack/form:packages/react-form/src/AppForm/helpers/formComponent.public.ts
  - TanStack/form:packages/react-form/src/AppForm/helpers/helperFactories.lib.tsx
  - TanStack/form:packages/react-form/src/types.public.ts
  - TanStack/form:examples/react/large-form/src/hooks/form.tsx
  - TanStack/form:examples/react/multi-step-wizard/src/hooks/form.tsx
  - TanStack/form:examples/react/ui-integration-shadcn/src/components/form/form-ui/*
  - TanStack/form:examples/react/large-form/src/components/text-fields.tsx
  - TanStack/form:examples/react/ui-integration-shadcn/src/components/form/app-form.ts
  - TanStack/form:examples/react/ui-integration-shadcn/src/components/form/fields-ui/*
  - TanStack/form:examples/react/ui-integration-shadcn/src/components/form/wrappers/text-field.tsx
  - TanStack/form:examples/react/ui-integration-shadcn/src/components/form/helpers.ts
  - TanStack/form:packages/react-form/tests/createFormHook.spec.tsx
  - TanStack/form:packages/react-form/tests/FormGroup.spec.tsx
  - TanStack/form:packages/react-form/tests/public/generic-field-components/*
  - TanStack/form:packages/react-form/tests/createFormHook.test-d.tsx
  - TanStack/form:packages/react-form/tests/public/field-components/*
  - TanStack/form:packages/react-form/tests/public/form-components/*
  - TanStack/form:packages/react-form/tests/public/form-hook-options/*
  - TanStack/form:packages/react-form/tests/public/form-options/DefaultFieldBoundaries.tsx
  - TanStack/form:packages/react-form/tests/public/form-options/DefaultFormVisibility.tsx
  - TanStack/form:packages/react-form/tests/public/form-options/FieldVisibilityDefaults.tsx
  - TanStack/form:packages/react-form/tests/public/form-options/InvalidSubmitDefaults.tsx
  - TanStack/form:packages/react-form/tests/public/form-options/ListenerDefaults.tsx
  - TanStack/form:packages/react-form/tests/public/form-options/UndefinedDefaults.test-d.tsx
  - TanStack/form:packages/react-form/tests/public/form-options/default-composition.spec.tsx
  - TanStack/form:packages/react-form/tests/public/form-options/default-options.spec.tsx
  - TanStack/form:packages/react-form/tests/public/validation-errors/CustomFormErrors.test-d.tsx
  - TanStack/form:packages/react-form/tests/submit-return.test-d.tsx
  - TanStack/form:packages/react-form/tests/public/submission-handling/SubmitMetadata.test-d.tsx
  - TanStack/form:packages/react-form/tests/public/submission-handling/SubmitMetadataEvents.test-d.tsx
---

Define shared controls and register them with `createFormHook` at module scope. This workflow is self-contained; no other skill is required. Preserve an existing application form hook when one already exists.

`fieldComponents` and `formComponents` are independently optional. Register only the components you need; use `createFormHook({ defaultOptions })` for shared behavior without components, or `createFormHook({})` for an unconfigured application hook. The options object is still required.

## Register field and form components

```tsx
import { createFormHook, getFormHookHelpers } from '@tanstack/react-form'
import type { TanStackForm, FormField } from '@tanstack/react-form'

function TextInputComponent({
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
        aria-invalid={field.meta.isInvalid}
      />
      {field.errors.map((error) => (
        <span key={error.message} role="alert">
          {error.message}
        </span>
      ))}
    </label>
  )
}

function SubmitButtonComponent({
  form,
  label,
}: {
  form: TanStackForm
  label: string
}) {
  return (
    <form.Subscribe selector={(state) => state.canSubmit}>
      {(canSubmit) => (
        <button type="submit" disabled={!canSubmit}>
          {label}
        </button>
      )}
    </form.Subscribe>
  )
}

const { fieldComponent, formComponent } = getFormHookHelpers()

export const TextInput = fieldComponent.create({
  component: TextInputComponent,
  replaceProperty: 'field',
})

export const SubmitButton = formComponent.create({
  component: SubmitButtonComponent,
  replaceProperty: 'form',
})

export const { useAppForm, appFormOptions, defineAppFieldGroup } =
  createFormHook({
    fieldComponents: { TextInput },
    formComponents: { SubmitButton },
    defaultOptions: {
      forms: {
        errorVisibility: ({ state, fieldState }) =>
          fieldState.meta.isBlurred || state.submissionAttempts > 0,
      },
    },
  })

const profileOptions = appFormOptions({ defaultValues: { name: '' } })

export function ProfileEditor() {
  const form = useAppForm({
    ...profileOptions,
    onSubmit: ({ value }) => {
      console.log(value.name)
    },
  })

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        form.handleSubmit().catch(console.error)
      }}
    >
      <form.Field name="name">
        {(field) => <field.TextInput label="Name" />}
      </form.Field>
      <form.SubmitButton label="Save" />
    </form>
  )
}
```

With `replaceProperty: 'field'`, render `<field.TextInput label="Name" />` through the field. If you import the prepared component directly, pass the field yourself with `<TextInput field={field} label="Name" />`.

Use a single string literal for `replaceProperty` on field and form components. With a union such as `'first' | 'second'`, TypeScript can let callers omit both props even though the helper supplies only one.

Render `field.Component` below the field that supplied it. A nested child field can render `<parent.TextInput />` and still edit the parent. When composing a preset from imported field controls, pass the preset's field to each prepared control.

Render `<form.SubmitButton label="Save" />` to supply the owning form to the button and its descendants. You can also import the prepared button and render `<SubmitButton form={form} label="Save" />` without a provider. Direct calls keep the original props.

If the selected prop is optional, omitting it lets the prepared component inherit the nearest form. Without a provider, the prop stays absent. Passing the prop explicitly, even as `undefined` or `null` when allowed, overrides inheritance for that component alone. Its children still inherit the nearest provider's form.

If the underlying form control accepts a ref, you can pass it through either render path.

Both field and form components support `React.memo` and `React.lazy`. Apply these wrappers before or after preparing the component with `fieldComponent.create` or `formComponent.create`. Use a `React.Suspense` boundary when rendering lazy controls.

This is the v2.0.0-alpha.3 API. Do not introduce v1's `createFormHookContexts`, `form.AppField`, or `form.AppForm` patterns.

## Keep a control out of the shared bundle

Prefer registering field controls on `createFormHook`. Omit `fieldComponents` from individual forms unless you need a control specific to one form, such as a date picker that should load only with a particular route.

If you do use per-form `fieldComponents`, always put them in the form's shared options when available. Pass them directly to `useAppForm` only when the form has no shared options.

For example, if the booking route loads separately, import `DatePicker` in the booking form module and define `const bookingOptions = appFormOptions({ defaultValues: { startDate: '' }, fieldComponents: { DatePicker } })`. Call `useAppForm(bookingOptions)` and type section props as `TanStackForm<typeof bookingOptions>`. This keeps the picker out of the shared hook's dependencies. Check the build output to confirm which chunks include it.

The form keeps the hook's controls. Choose distinct top-level names, including for namespaces. Registrations stay fixed for the form's lifetime and follow the same injection and value matching rules as shared controls. Keep `formComponents` on `createFormHook`.

Both `appFormOptions.strictSchema` and `appFormOptions.looseSchema` also accept `fieldComponents`.

If a reusable section only needs shared form components such as `form.SubmitButton`, type its `form` prop as `TanStackForm<typeof appFormOptions>`. Using the helper itself lets the section accept forms from the same hook with different field controls.

## Match controls to fields

For `fieldComponent.create` and `fieldComponent.generic`, describe the injected field with `FormField` or `ReadonlyFormField`. The prop cannot require a specific field name or owning form. Use a [field group](../field-groups/SKILL.md) if the control needs other fields.

`fieldComponent.create` checks the selected prop against each field. The example's `FormField<string>` lets the input write any string, so it won't appear on a field restricted to `'draft' | 'published'`. A counter with a `ReadonlyFormField<string>` prop works on both. See `@tanstack/form-core#form-options` for separate read and write types.

Register plain components directly when they need no injection. Use `const { formHook } = getFormHookHelpers()` and wrap each nested group with `formHook.namespace()`. For example, `fieldComponents: { inputs: formHook.namespace({ TextInput }) }` exposes `<field.inputs.TextInput label="Name" />`. The same pattern groups form components under names like `form.actions.Save`.

## Keep other props tied to the field value

Use `fieldComponent.generic` when a prop such as a choice's `value` must follow each field's exact type. Register the result of `createComponent()` in `fieldComponents`.

```tsx
import { getFormHookHelpers } from '@tanstack/react-form'
import type { FormField } from '@tanstack/react-form'

function ChoiceButton<T extends string>({
  field,
  value,
}: {
  field: FormField<T>
  value: T
}) {
  return (
    <button type="button" onClick={() => field.handleChange(value)}>
      {value}
    </button>
  )
}

const { fieldComponent } = getFormHookHelpers()

export class ChoiceDefinition extends fieldComponent.generic({
  component: ChoiceButton,
  replaceProperty: 'field',
}) {
  component = this.define(this.input<this['value']>)
}

export const Choice = ChoiceDefinition.createComponent()
```

On a `'draft' | 'published'` field, `<field.Choice value="draft" />` works and `value="archived"` fails type checking. Export the definition type when emitting declarations.

For additional type parameters, define the caller's props without the field. Replace the class member above with a signature such as `declare component: <Option>(props: SelectProps<this['value'], Option>) => ReactNode`. This lets JSX infer `Option` at each call. In the standalone component, extend `SelectProps<NoInfer<TValue>, Option>` with `field: FormField<TValue>` so only the field determines `TValue`.

## Share defaults and typed options

Configure shared behavior once in `createFormHook({ defaultOptions })`. Each optional scope supports a specific set of options:

| Scope        | Applies to                                                                                                | Supported options                                 |
| ------------ | --------------------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| `forms`      | Every `useAppForm` instance                                                                               | `errorVisibility`, `listeners`, `onSubmitInvalid` |
| `fields`     | Rendered fields and array fields, including group subfields rendered through either the form or group API | `errorVisibility`, `listeners`                    |
| `formGroups` | Every `form.FormGroup`                                                                                    | `onSubmitInvalid`                                 |

Omitted local properties inherit defaults. A defined local `errorVisibility` replaces the shared policy; explicit `undefined` inherits it. Configure error boundaries and validators locally. Shared callbacks cannot assume a particular value shape; keep logic that needs inferred form or field values in local callbacks. Keep validator and listener array lengths constant.

Shared listeners and invalid-submit callbacks receive `meta` as `unknown`, because the hook serves forms with different metadata types. Narrow it before reading application properties, or keep action-specific logic in local callbacks. Configure a typed `onSubmitMeta` default through `appFormOptions` or `useAppForm`; it is not a supported `defaultOptions` property. Load `@tanstack/form-core#form-options` for metadata inference and overrides.

Listeners and invalid-submit callbacks accept bare defaults or `{ value, behaviour }` wrappers. Bare defaults use `replaceDefault`; wrappers require an explicit `behaviour`:

| `behaviour`      | When both default and local options are defined                                                              |
| ---------------- | ------------------------------------------------------------------------------------------------------------ |
| `replaceDefault` | Use only the local array or callback.                                                                        |
| `defaultFirst`   | Put default listeners first, or await the default invalid-submit callback before calling the local callback. |
| `localFirst`     | Put local listeners first, or await the local invalid-submit callback before calling the default callback.   |

Explicit local `undefined` disables the default with `replaceDefault`, including bare defaults. With `defaultFirst` or `localFirst`, it contributes no local listeners or callback, so the default still runs. To inherit a replacement default, omit the local property instead of passing `undefined`.

Composed invalid-submit callbacks run sequentially and stop if the first throws or rejects. Listener composition selects array order; asynchronous or debounced listeners can finish in a different order. Load `@tanstack/form-core#listeners` through Intent for listener triggers, watched fields, side effects, and cancellation.

The example shares an error-visibility policy across application forms: show a field's errors after blur or a submission attempt. Visibility controls exposed errors; hidden errors still block submission.

Use the returned `appFormOptions` for shared options that need registered component types. For schema helpers and inferred defaults, load `@tanstack/form-core#form-options` through Intent. For validation policies, load `@tanstack/form-core#validation`.

`useAppForm` infers form and field error types from validators and the submission handler's return type. Omitting `onSubmit` adds no submission error type. When no form-level error type is inferred, `form.state.errors` falls back to `ValidationIssue[]`. Specific inferred error types retain their custom properties.

An `unknown` or `any` submission return, including through a promise, allows basic `ValidationIssue` errors. Narrow those errors before reading custom properties.

When extracting sections for one known form, prefer [splitting forms through typed props](../splitting-forms/SKILL.md). When reusable sections need registered field controls across different form shapes, read [field groups](../field-groups/SKILL.md) and use this hook's `defineAppFieldGroup`. When descendants need a concrete typed form through context, read [form context](../form-context/SKILL.md). For reactive status, read [subscriptions](../subscriptions/SKILL.md).

## Check the controls

Render two forms and verify each registered control reads and changes its owning form. Confirm injected API props are absent from calls through the field or form, value-specific controls reject incompatible fields, and ordinary props remain required. Check that the status button updates during edits or submission.

The [large-form setup](https://github.com/TanStack/form/blob/main/examples/react/large-form/src/hooks/form.tsx), [field component cases](https://github.com/TanStack/form/tree/main/packages/react-form/tests/public/field-components), and [form component cases](https://github.com/TanStack/form/tree/main/packages/react-form/tests/public/form-components) establish these patterns.
