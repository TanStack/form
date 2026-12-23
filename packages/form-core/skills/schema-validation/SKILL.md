---
name: schema-validation
description: Use when integrating Zod, Valibot, ArkType, Effect, or another
  Standard Schema with TanStack Form in any adapter, routing schema issues to
  fields, or submitting transformed schema output.
metadata:
  purpose: Integrate Standard Schema validation and use parsed submission output while preserving editable form values.
  type: core
  library: '@tanstack/form-core'
  library_version: '2.0.0-alpha.4'
sources:
  - TanStack/form:docs/framework/react/guides/validation-outputs.md
  - TanStack/form:docs/framework/react/guides/handling-submissions.md
  - TanStack/form:packages/form-core/src/FormApi/formSubmit.public.ts
  - TanStack/form:examples/react/standard-schema/src/index.tsx
  - TanStack/form:examples/react/next-server-actions-zod/src/example/form-options.ts
  - TanStack/form:packages/form-core/src/pipeline/validation/standardSchema.lib.ts
  - TanStack/form:packages/form-core/src/pipeline/validation/validation.public.ts
  - TanStack/form:packages/form-core/src/pipeline/validation/formValidators.public.ts
  - TanStack/form:packages/form-core/src/pipeline/validation/validationContext.lib.ts
  - TanStack/form:packages/form-core/src/pipeline/validation/clientValidation.lib.ts
  - TanStack/form:packages/form-core/src/pipeline/validation/serverValidation.lib.ts
  - TanStack/form:packages/form-core/src/validation/results/parseIssues.lib.ts
  - TanStack/form:packages/form-core/src/validation/results/standardSchema.lib.ts
  - TanStack/form:packages/form-core/src/validation/results/standardSchema.public.ts
  - TanStack/form:packages/form-core/tests/schema-parsing.test-d.ts
  - TanStack/form:packages/react-form/tests/public/schema-parsing/*
  - TanStack/form:packages/react-form/tests/public/form-options/ValidatorOutputs.test-d.tsx
  - TanStack/form:packages/form-core/tests/validation-output.test.ts
  - TanStack/form:packages/form-core/tests/validation-output.test-d.ts
  - TanStack/form:packages/react-form/tests/public/submission-handling/SubmissionWizard.tsx
  - TanStack/form:packages/react-form/tests/public/submission-handling/group-submission.spec.tsx
  - TanStack/form:packages/react-form/tests/public/submission-handling/submission-handling.spec.tsx
  - TanStack/form:examples/react/standard-schema/package.json
---

Use the project's existing schema library through Standard Schema. Keep the existing framework adapter and its form creation API.

## Register the schema as a validator

```ts
import { formOptions } from '@tanstack/form-core'
import { z } from 'zod'

const profileSchema = z.object({
  name: z.string().min(3, 'Enter at least three characters'),
  email: z.email('Enter a valid email'),
})

export const profileOptions = formOptions.strictSchema(profileSchema, {
  defaultValues: { name: '', email: '' },
  validators: [{ run: profileSchema, triggers: ['change'] }],
})
```

Pass the options to the adapter's form creation API. Its public package can also supply the core helpers.

Put the schema directly in `run`. A compatible schema needs no TanStack-specific schema adapter. `strictSchema` and `looseSchema` provide types without registering runtime validation. Read [form options](../form-options/SKILL.md) when choosing between complete and incomplete defaults.

This validator runs on change and on client submission. Omit `triggers` for client submission-only validation at form, field, or form-group scope. Read [validation](../validation/SKILL.md) for scheduling and async policies.

When using Valibot, ArkType, or Effect, read [schema providers](references/schema-providers.md) for the supported integration shape. Check the installed provider version for Standard Schema support.

To reuse the schema on the server, add `'server'` to the form validator's triggers. Only validators selected for the server supply parsed output there. Even with `triggers: ['server']`, client submission runs the validator by default. Setting `skipOnSubmit: true` skips the client submit check while the shared schema still ships in the client bundle.

To keep a large schema or private rules out of the browser, import them only in server code. Parse `value` in the server `onSubmit` and return `createValidationError(...)` for invalid input.

For the framework wiring, load `@tanstack/react-form-nextjs#nextjs-server-actions` or `@tanstack/react-form-start#start-server-functions` through Intent in the corresponding app. When no suitable integration exists, read [custom server submission](../custom-server-submission/SKILL.md).

## Choose the schema's scope

Use an object schema at form level for rules covering multiple fields. Use a value schema in a field's validator for a rule concerning that field. A field validator receives that field's value.

By default, form-level schema issues with paths are routed to their fields. Issues without a usable field path remain form errors. A group schema uses group-relative paths. Form and group validators can change these destinations with `fieldErrorTarget`; read [validation](../validation/SKILL.md#choose-field-or-form-errors). Render field errors through `field.errors.map((error) => error.message)`. Configure `errorVisibility` separately when errors should remain hidden until interaction.

Keep a complete schema at form level when submission must validate values belonging to unmounted wizard steps. Do not rely solely on validators attached to currently rendered fields or groups.

## Submit parsed output

```ts
import { formOptions } from '@tanstack/form-core'
import { z } from 'zod'

const schema = z.object({
  name: z.string().trim().min(1, 'Enter a name'),
  age: z.string().regex(/^\d+$/, 'Enter an age').transform(Number),
})

export const personOptions = formOptions.strictSchema(schema, {
  defaultValues: { name: '', age: '' },
  validators: [{ run: schema }],
  onSubmit: ({ value, validatorOutputs: [parsed] }) => {
    console.log(value.age) // Editable input: string
    console.log(parsed.age) // Validated output: number
  },
})
```

Schema transforms do not replace editable form values. Each form validator contributes one submission output at its array position. A skipped validator contributes `undefined`. Use the schema's output entry when saving parsed data.

Use the callback's `value` or `validatorOutputs` for submission data. They belong to the values captured when submission started; `formApi.state.values` can include edits made while submission is pending.

Do not modify form values from a validator. Apply input conversions in input handlers when the form itself should store a different type.

## Wrap parsing only when custom work requires it

```ts
import { formOptions } from '@tanstack/form-core'
import { z } from 'zod'

const schema = z.object({ name: z.string().trim().min(1, 'Enter a name') })

export const customOptions = formOptions({
  defaultValues: { name: '' },
  validators: [
    {
      run: async ({ parseWithSchemaAsync, createOutput }) => {
        const result = await parseWithSchemaAsync(schema)
        if (!result.success) return result.errors
        return createOutput(result.value)
      },
    },
  ],
})
```

Validator contexts and form or group `onSubmit` contexts expose `parseWithSchema` and `parseWithSchemaAsync`. Use these helpers in place of the removed `parseIssues`. `parseWithSchema` requires a synchronous schema result and throws if it receives a promise or thenable. `parseWithSchemaAsync` accepts either synchronous or asynchronous results and always returns a promise.

Check `result.success`: success provides typed `result.value`; failure provides `result.errors`. Form and group errors are mutable maps with `form`, `fields`, `addFormError`, and `addFieldError`. Field errors are issue arrays, and all issues stay on that field even when they carry paths. Inspecting or editing errors does not report them; return `result.errors` to do so. In `onSubmit`, those errors already carry the submission marker. Validator `fieldErrorTarget` options do not reroute errors returned by `onSubmit`.

The helpers parse their context's value by default. In `onSubmit`, this is the captured submission value, including when parsing starts after an asynchronous wait. An optional second argument supplies a replacement input of the same context value type, such as `parseWithSchema(schema, { name: 'Alice' })`. The schema's input type must be compatible with that context type. Replacement input also determines how issue paths distinguish array indexes from object keys; it does not update editable values.

Successful parsing stays local until a form or group validator returns `createOutput(result.value)`. Returning parsed data directly can be interpreted as a validation error. A callback validator's inferred output entry can include `undefined`, so narrow it before use. Parsing errors use the mutable map's general `ValidationIssue` error type at form and group scope. Prefer direct `run: schema` when no custom work is needed; it preserves schema issue and output inference.

## Check the result

Submit invalid data and confirm that submission is blocked and messages reach the expected fields. Submit valid data and check the parsed output's type and value. Confirm that the editable input remains unchanged by schema transforms.

The [public schema example](https://github.com/TanStack/form/blob/main/examples/react/standard-schema/src/index.tsx), [adapter output type cases](https://github.com/TanStack/form/blob/main/packages/react-form/tests/public/form-options/ValidatorOutputs.test-d.tsx), and [schema runner](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/standardSchema.lib.ts) establish these integration rules for v2.0.0-alpha.4.
