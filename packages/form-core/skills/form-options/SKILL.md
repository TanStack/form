---
name: form-options
description: Use when choosing or sharing typed TanStack Form options, defining
  initial values, typing reusable field readers and writers, resetting a field,
  resetting after a save, choosing submission metadata, understanding recursive field value
  inference, or deciding between formOptions, strictSchema, and looseSchema in
  any framework adapter.
metadata:
  purpose: Choose reusable form options that preserve value and callback inference across framework adapters.
  type: core
  library: '@tanstack/form-core'
  library_version: '2.0.0-alpha.5'
sources:
  - TanStack/form:packages/preact-form/tests/FormGroup.test-d.tsx
  - TanStack/form:packages/form-core/src/FormGroupApi/FormGroupApi.public.ts
  - TanStack/form:packages/form-core/tests/FormGroupApi/FormGroupApi.lib.spec.ts
  - TanStack/form:packages/form-core/src/FormApi/groupFieldMethods.lib.ts
  - TanStack/form:packages/form-core/tests/FormApi/FormApi.public.test-d.ts
  - TanStack/form:packages/form-core/src/FormApi/FormApi.lib.ts
  - TanStack/form:packages/form-core/src/FormApi/formReset.lib.ts
  - TanStack/form:packages/form-core/src/FormApi/FormApiFieldMethods.types.public.ts
  - TanStack/form:packages/form-core/src/FieldApi/FieldApi.public.ts
  - TanStack/form:packages/form-core/tests/FieldApi/FieldApi.public.test-d.ts
  - TanStack/form:packages/form-core/src/FieldApi/FieldApi.lib.ts
  - TanStack/form:packages/form-core/src/FieldGroup/FieldGroupApi.lib.ts
  - TanStack/form:packages/form-core/src/pipeline/validation/ValidatorInstance.lib.ts
  - TanStack/form:packages/vue-form/src/VueForm/fieldView.lib.ts
  - TanStack/form:packages/react-form/tests/public/field-state/ResetFieldErrors.tsx
  - TanStack/form:packages/react-form/tests/public/field-state/reset-field-errors.spec.tsx
  - TanStack/form:packages/form-core/tests/FormApi/FormApi.lib.spec.ts
  - TanStack/form:packages/form-core/tests/FormApi/submission-handling.spec.ts
  - TanStack/form:packages/form-core/tests/FieldApi/FieldApi.lib.spec.ts
  - TanStack/form:examples/angular/query-integration/src/app.component.ts
  - TanStack/form:examples/lit/query-integration/src/index.ts
  - TanStack/form:examples/preact/query-integration/src/app.tsx
  - TanStack/form:examples/react/query-integration/src/app.tsx
  - TanStack/form:examples/solid/query-integration/src/App.tsx
  - TanStack/form:examples/svelte/query-integration/src/QueryForm.svelte
  - TanStack/form:packages/form-core/src/FormApi/formState.lib.ts
  - TanStack/form:packages/form-core/src/FormGroupApi/formGroupState.lib.ts
  - TanStack/form:packages/form-core/tests/FormApi/validation.spec.ts
  - TanStack/form:packages/form-core/tests/FormGroupApi/FormGroupApi.spec.ts
  - TanStack/form:packages/form-core/src/utils.lib.ts
  - TanStack/form:packages/react-form/tests/public/submission-handling/submission-errors.spec.tsx
  - TanStack/form:packages/react-form/tests/public/submission-handling/submission-cleanup.spec.tsx
  - TanStack/form:packages/react-form/tests/public/submission-handling/FormSubmissionErrors.tsx
  - TanStack/form:packages/react-form/tests/public/submission-handling/ResetAfterSave.tsx
  - TanStack/form:packages/react-form/tests/public/submission-handling/reset-after-save.spec.tsx
  - TanStack/form:packages/form-core/src/FormApi/formOptions.public.ts
  - TanStack/form:packages/form-core/src/FormApi/formOptionsTypes.lib.ts
  - TanStack/form:packages/form-core/src/FormApi/formSubmit.public.ts
  - TanStack/form:packages/form-core/src/FormApi/FormApi.public.ts
  - TanStack/form:packages/form-core/src/deep-keys.public.ts
  - TanStack/form:packages/form-core/src/submissionAttempt.lib.ts
  - TanStack/form:packages/form-core/src/submissionHandler.lib.ts
  - TanStack/form:packages/form-core/src/validation/state.public.ts
  - TanStack/form:packages/form-core/tests/FormApi/formOptions.public.test-d.ts
  - TanStack/form:packages/form-core/tests/deep-keys.test-d.ts
  - TanStack/form:packages/form-core/tests/validation.test-d.ts
  - TanStack/form:packages/react-form/src/ReactForm/useForm.public.ts
  - TanStack/form:packages/react-form/src/types.public.ts
  - TanStack/form:packages/react-form/tests/public/field-state/FieldValues.test-d.tsx
  - TanStack/form:packages/angular-form/tests/public/annotations/annotations.test-d.ts
  - TanStack/form:packages/lit-form/tests/public/annotations/annotations.test-d.ts
  - TanStack/form:packages/preact-form/tests/public/field-components/FieldAnnotations.test-d.tsx
  - TanStack/form:packages/solid-form/tests/adapter.test-d.tsx
  - TanStack/form:packages/svelte-form/tests/public/field-components/LooseFields.test-d.svelte
  - TanStack/form:packages/svelte-form/tests/public/field-components/Bio.svelte
  - TanStack/form:packages/svelte-form/tests/public/field-components/FieldSummary.svelte
  - TanStack/form:packages/vue-form/tests/public/annotations/FormField.test-d.vue
  - TanStack/form:packages/vue-form/tests/public/annotations/TextReader.test-d.vue
  - TanStack/form:packages/vue-form/tests/public/annotations/TextEditor.test-d.vue
  - TanStack/form:packages/angular-form/src/inject-form.ts
  - TanStack/form:packages/angular-form/src/types.public.ts
  - TanStack/form:packages/lit-form/src/tanstack-form-controller.ts
  - TanStack/form:packages/lit-form/src/types.public.ts
  - TanStack/form:packages/preact-form/src/PreactForm/useForm.public.ts
  - TanStack/form:packages/preact-form/src/types.public.ts
  - TanStack/form:packages/solid-form/src/createForm.public.ts
  - TanStack/form:packages/solid-form/src/types.public.ts
  - TanStack/form:packages/svelte-form/src/AppForm/appFormOptions.public.ts
  - TanStack/form:packages/svelte-form/src/AppForm/createFormHook.public.ts
  - TanStack/form:packages/svelte-form/src/SvelteForm/createForm.public.ts
  - TanStack/form:packages/svelte-form/src/types.public.ts
  - TanStack/form:packages/vue-form/src/VueForm/useForm.public.ts
  - TanStack/form:packages/vue-form/src/types.public.ts
  - TanStack/form:packages/react-form/tests/public/submission-handling/SubmitMetadata.test-d.tsx
  - TanStack/form:packages/react-form/tests/public/submission-handling/SubmitMetadataOrder.test-d.tsx
  - TanStack/form:packages/angular-form/tests/public/submission-handling/SubmitMetadata.test-d.ts
  - TanStack/form:packages/lit-form/tests/public/submission-handling/SubmitMetadata.test-d.ts
  - TanStack/form:packages/preact-form/tests/public/submission-handling/SubmitMetadata.test-d.tsx
  - TanStack/form:packages/solid-form/tests/public/submission-handling/SubmitMetadata.test-d.tsx
  - TanStack/form:packages/svelte-form/tests/public/field-components/FormFieldComponents.test-d.svelte
  - TanStack/form:packages/svelte-form/tests/public/submission-handling/SubmitMetadata.test-d.svelte
  - TanStack/form:packages/vue-form/tests/public/submission-handling/SubmitMetadata.test-d.vue
  - TanStack/form:packages/react-form/tests/public/submission-handling/SubmitMetadataForm.tsx
  - TanStack/form:packages/react-form/tests/public/submission-handling/submit-metadata.spec.tsx
  - TanStack/form:examples/react/basic-splitting-form/src/sharedForm.ts
---

Choose the helper from the form's editable values and the available schema. Keep the application's existing framework adapter.

## Choose the options helper

| Situation                                                                   | Use                                         | Result                                                                                                      |
| --------------------------------------------------------------------------- | ------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Options stay inside one adapter form declaration                            | Inline options                              | The adapter infers values and callbacks.                                                                    |
| Options are shared or declared outside the form                             | `formOptions(options)`                      | Defaults determine the value type. Callbacks retain contextual types.                                       |
| A Standard Schema defines the input type and defaults match it              | `formOptions.strictSchema(schema, options)` | Values follow the schema's input type, including unions and required properties.                            |
| A Standard Schema defines the input type but the initial form is incomplete | `formOptions.looseSchema(schema, options)`  | Defaults can omit properties or contain `null` or `undefined`. These empty states remain in the value type. |

The helpers return the supplied options object unchanged. They neither create a form nor validate values. Register a schema in `validators` when runtime validation is required.

## Share inferred options

```ts
import { formOptions } from '@tanstack/form-core'

export const profileOptions = formOptions({
  defaultValues: {
    name: '',
    interests: [] as string[],
  },
  onSubmit: ({ value }) => {
    console.log(value.name, value.interests)
  },
})
```

Pass the result to the adapter's form creation API. Spread it before local overrides when extending it. JavaScript spread replaces properties, including entire validator arrays.

Use the adapter's public package for imports when it already exports these helpers. The core import above shows the shared API. Preserve an existing adapter helper such as `appFormOptions` when it carries registered component types.

## Type submission metadata

Use `onSubmitMeta` for information about the action being submitted, such as saving a draft or publishing. Keep editable data in `defaultValues`.

```ts
import { formOptions } from '@tanstack/form-core'

type SubmitMeta = { intent: 'save' | 'publish' }
const defaultSubmitMeta: SubmitMeta = { intent: 'save' }

export const articleOptions = formOptions({
  defaultValues: { title: '' },
  onSubmitMeta: defaultSubmitMeta,
  onSubmit: ({ value, meta }) => {
    console.log(meta.intent, value.title)
  },
  onSubmitInvalid: ({ meta, reason }) => {
    console.error(meta.intent, reason)
  },
})
```

After creating the form with these options, call `form.handleSubmit({ intent: 'publish' })` to override metadata for one attempt. Use the adapter's form API, such as `controller.api` in Lit. Calling `form.handleSubmit()` or passing `undefined` uses the current form option's default. Other values, including `null`, `false`, and `0`, override the default when the declared metadata type accepts them. An override does not update the default.

The `onSubmitMeta` option determines the metadata type for callbacks and `handleSubmit`. Omitting it infers `undefined`; callbacks and later submission arguments cannot widen that type. Declare the intended union, as above, when more than one action is allowed. Both schema helpers and adapter options helpers preserve this type.

Each attempt captures its metadata before listeners and validation start. Updating the default while async validation is pending affects later attempts. The captured metadata reaches that attempt's validators, submit listeners, `onSubmit`, and `onSubmitInvalid`. Other events receive `undefined`; read [validation](../validation/SKILL.md) for event narrowing and metadata-dependent checks.

## Enable a submit button

Use `form.state.canSubmit` to enable a submit button when the form is valid and neither validation nor submission is pending. Also check `form.state.isDirty` if saving requires edits.

For a button that submits one group, use `group.state.canSubmit`. While a shipping field is validating, the shipping group and the form both report `false`. An unrelated billing group can still report `true`.

Calling `handleSubmit()` starts an attempt even when `canSubmit` is false. If users need to submit to reveal hidden errors or rerun submit-only validators, disable the button only while `isSubmitting` is true.

Use group methods with paths relative to the group. For an `address` group, `group.resetField('city')` restores `group.defaultValues.city`, and `group.pushFieldValue('lines', line)` appends an address line. Check `group.state.isDefaultValue` to see whether the group matches its defaults again. `group.state.meta.isDirty` can stay true after edits are undone.

## Type a reusable field parameter

Choose the type by what the function reads and writes. Import `FormField` and `ReadonlyFormField` from `@tanstack/form-core` or your adapter package. All adapters use the same field type names.

- Use `ReadonlyFormField` for errors or metadata on any field. Its value is `unknown`. Use `ReadonlyFormField<string>` to read strings, including string literals. Both allow `handleBlur()` and `reset()`.
- Use `FormField<string>` to read and write arbitrary strings. A field limited to `'draft' | 'published'` cannot accept every string.
- Use `FormField<TRead, TWrite>` when you write a narrower type than you read. This function accepts both string and nullable string fields because it always writes a string.

```ts
import type { FormField } from '@tanstack/form-core'

function trimName(field: FormField<string | null, string>) {
  field.handleChange((previous) => previous?.trim() ?? '')
}
```

For a helper called from a validator or predicate, let the callback infer its read-only API and pass the helper just the values it needs. Those readers lack the store and reset methods that `ReadonlyFormField` requires.

When the write type includes a variable-length array, array methods can be available even if the current value is a string. For a mixed type like `FormField<string | string[]>`, check `Array.isArray(field.value)` before calling them. Fixed tuples alone have no structural array methods. For `FormField<string[] | readonly [number, number]>`, only strings can be pushed, while a filter can encounter strings or numbers.

## Reset one field

Use `field.reset()` or `form.resetField('password')` to restore the default value and clear errors. Wrap the call in `() => field.reset()` so an event handler doesn't pass the event as reset options.

To clear a rejected password with an empty default and keep the submission error visible, call `formApi.resetField('password', { keepErrors: true })` in `onSubmitInvalid`. From the field itself, use `field.reset({ keepErrors: true })`. Only that field keeps its errors. Reset still clears subfield errors, resets dirty state, and cancels pending validation.

## Reset after saving

After saving, call `reset(savedValues)` from the client’s `onSubmit` callback. It immediately makes the complete saved values the new defaults and lets the submission finish. Use `reset()` to restore the current defaults or `reset(draft, { keepDefaultValues: true })` to show temporary values. For a nullable form, `reset(null)` sets both the value and defaults to `null`.

Both `onSubmit` and `onSubmitInvalid` provide this helper. You can call it after the callback finishes. It stops working when a newer submission starts, the form unmounts, or you discard the submission. To clear the outcome and abort the running callback's signal, call `reset(undefined, { discardSubmission: true })`.

Outside the callback, `form.reset()` discards the submission by default. Use `form.reset(undefined, { keepSubmission: true })` to preserve the outcome and let a running callback finish updating it. Reset always cancels pending validation.

Both reset methods clear the attempt count by default. Pass `keepSubmissionAttempts: true` in the second argument when fields should stay touched and rules based on `submissionAttempts` should stay active.

Use `isSubmitted` to tell whether an attempt has completed and `isSubmitSuccessful` to check its outcome. Both flags keep the previous result during a retry. Use `isSubmitting` for pending UI. Clearing errors leaves the last outcome intact.

## Type complete schema defaults

```ts
import { formOptions } from '@tanstack/form-core'
import { z } from 'zod'

const schema = z.object({
  status: z.enum(['draft', 'published']),
  age: z.number(),
})

export const articleOptions = formOptions.strictSchema(schema, {
  defaultValues: { status: 'draft', age: 0 },
  validators: [{ run: schema }],
})
```

`status` accepts either schema member even though the default is `'draft'`. Type compatibility does not imply validity: a numeric default can still fail a schema's minimum constraint.

## Type incomplete schema defaults

```ts
import { formOptions } from '@tanstack/form-core'
import { z } from 'zod'

const schema = z.object({ name: z.string(), age: z.number() })

export const registrationOptions = formOptions.looseSchema(schema, {
  defaultValues: { name: '', age: null },
  validators: [{ run: schema }],
  onSubmit: ({ value, validatorOutputs: [parsed] }) => {
    console.log(value.age, parsed.age)
  },
})
```

The editable `value.age` includes `null`. Successful schema output has a numeric `age`. Loose defaults do not make the schema accept empty values.

When adding schema validation or using transformed output, read [schema validation](../schema-validation/SKILL.md). When selecting validation triggers or error visibility, read [validation](../validation/SKILL.md). For dependent field updates or autosave, read [listeners](../listeners/SKILL.md).

## Common mistakes

Do not supply explicit generic arguments to form creation APIs or the `formOptions` helpers. These APIs infer connected value, validator, and callback types. Their generic parameters are library-managed.

| Avoid                                                 | Why                                                                                                                                                | Use instead                                                                     |
| ----------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| `formOptions<Profile>(...)`                           | Supplying only a value type does not match the APIs' connected generic parameters. Filling the remaining arguments manually can discard inference. | Type `defaultValues`, or use `strictSchema` or `looseSchema`.                   |
| `const options: AnyFormOptions = ...`                 | The annotation erases value, validator, and submission types.                                                                                      | Declare shared options through `formOptions`.                                   |
| Callback parameters or option objects cast to `any`   | The cast bypasses checks that should reveal a configuration mismatch.                                                                              | Keep callbacks inside the typed helper call and correct the defaults or schema. |
| `satisfies Profile` as the only way to widen defaults | `satisfies` checks compatibility but does not widen empty arrays or single literals into the intended value type.                                  | Give the defaults an application type.                                          |

For a value type without a schema, type the defaults:

```ts
import { formOptions } from '@tanstack/form-core'

interface Profile {
  status: 'draft' | 'published'
  interests: string[]
}

const defaultValues: Profile = { status: 'draft', interests: [] }

export const profileOptions = formOptions({
  defaultValues,
  onSubmit: ({ value }) => {
    console.log(value.status, value.interests)
  },
})
```

Application data types and supported utility types can still take explicit type arguments. Let the adapter infer the form type when you create the form.

## Type recursive values

Recursive application types can be used in typed defaults. Field paths and values stay precise until a type repeats along a path. Below that point, recursive object paths accept arbitrary dot suffixes; recursive array paths accept an array index followed by an arbitrary suffix. A recursive union containing both objects and arrays accepts both forms. A misspelled deeper field can therefore pass type checking.

For a value typed as `type TreeNode = { value: string; children: TreeNode[] }`, a root `value` field is `string`, and `children[0]` is `TreeNode`. A deeper path such as `children[0].value` has type `TreeNode | TreeNode[] | string | undefined`. These deeper paths use the union of reachable values within the recursive type, including `undefined`; unrelated form fields do not widen that union. Reachable `unknown` or `any` values can erase that union's precision.

Narrow the returned value before reading properties or passing it to a control that expects a specific type. Use a finite editable shape when controls require precise field paths and value types at every level. Keep the form and field APIs inferred from typed defaults; casting their values or supplying library-managed generics does not restore path checking below a repeated type.

## Check the result

Check types where the options are consumed by the adapter. A union field must accept every intended member. Empty arrays must accept the intended items. Loose defaults must retain their empty states in callbacks. For recursive values, check precise fields before the repeated type and narrow the broader values below it. Confirm that schema validation is registered separately when required.

The helper behavior and these boundaries are established in the [public options source](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/formOptions.public.ts) and [options type cases](https://github.com/TanStack/form/blob/main/packages/form-core/tests/FormApi/formOptions.public.test-d.ts). These instructions target v2.0.0-alpha.4; use the installed version's API when working with another release.
