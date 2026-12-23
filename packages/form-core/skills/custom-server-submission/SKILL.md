---
name: custom-server-submission
description: Use when building a custom TanStack Form server adapter with
  createServerSubmit or handling hydrated and native form submissions in a
  framework without a suitable TanStack Form integration.
metadata:
  purpose: Connect a custom server transport to TanStack Form and restore validation errors, safe values and reset instructions.
  type: core
  library: '@tanstack/form-core'
  library_version: '2.0.0-alpha.4'
sources:
  - TanStack/form:INVARIANTS.md
  - TanStack/form:packages/form-core/src/FormApi/FormApi.public.ts
  - TanStack/form:packages/form-core/src/FormApi/formReset.lib.ts
  - TanStack/form:packages/form-core/tests/FormApi/FormApi.lib.spec.ts
  - TanStack/form:packages/form-core/src/FormApi/initializeForm.lib.ts
  - TanStack/form:packages/form-core/src/submissionError.lib.ts
  - TanStack/form:packages/form-core/src/FormApi/formServerState.public.ts
  - TanStack/form:packages/form-core/src/FormApi/formServerState.lib.ts
  - TanStack/form:packages/form-core/src/FormApi/formSubmit.public.ts
  - TanStack/form:packages/form-core/src/FormApi/formOptions.public.ts
  - TanStack/form:packages/form-core/src/FormApi/initialFormState.lib.ts
  - TanStack/form:packages/form-core/src/pipeline/validation/serverValidation.lib.ts
  - TanStack/form:packages/form-core/src/pipeline/validation/selection.lib.ts
  - TanStack/form:packages/form-core/tests/serverValidate.spec.ts
  - TanStack/form:packages/form-core/tests/serverValidate.test-d.ts
  - TanStack/form:packages/form-core/tests/validation-output.test.ts
  - TanStack/form:packages/form-core/tests/validation-output.test-d.ts
  - TanStack/form:packages/react-form/tests/public/server-submit/*
  - TanStack/form:packages/react-form-nextjs/src/createNextActions.ts
  - TanStack/form:packages/react-form-start/src/createStartSubmit.ts
---

Prefer the framework integration when it fits. For Next.js Server Actions, load `@tanstack/react-form-nextjs#nextjs-server-actions` through Intent. For TanStack Start server functions, load `@tanstack/react-form-start#start-server-functions`.

For a custom integration, keep the application's existing request and response conventions. `createServerSubmit` takes decoded values, runs server validation and returns a result the form understands. Your integration supplies the endpoint, request decoding, serialization and any storage needed across a redirect.

## Choose where to validate

Share rules that give people immediate feedback, such as a minimum username length. Use `triggers: ['change', 'server']` to run the same rule while editing and when the server receives the submission.

**Shared validators ship to the browser.** Even with `triggers: ['server']`, the client runs the validator on submit by default. Adding `skipOnSubmit: true` skips that client check. The validator and its dependencies still reach the client bundle through the shared options.

Keep database lookups, private rules and large schemas that only the server needs in a server-only module. Call them from the server `onSubmit` and return `createValidationError(...)` for expected failures. If the schema lives entirely on the server, parse `value` there before using it.

## Share the options and keep the handler on the server

Put the schema, `Signup` and `options` in `shared.ts`. Keep the handler and its dependencies in `server.ts`, importing `options` and the `Signup` type from the shared module. The form matches returned validator results by position, so keep the same validators in the same order on both sides. The example uses Zod. For other providers, read [schema validation](../schema-validation/SKILL.md).

```ts
import { createServerSubmit, formOptions } from '@tanstack/form-core'
import { z } from 'zod'

// shared.ts
const schema = z.object({
  username: z.string().trim().min(3),
  password: z.string().min(8),
})
export type Signup = z.input<typeof schema>
export const options = formOptions.strictSchema(schema, {
  defaultValues: { username: '', password: '' },
  validators: [{ triggers: ['change', 'server'], run: schema }],
})

// server.ts
type Register = (signup: Signup) => Promise<string | undefined>

export const submit = createServerSubmit(options, {
  getValuesToRestore: ({ username }) => ({ username, password: '' }),
  onSubmit: async (
    { validatorOutputs: [parsed], createValidationError, createOutput, reset },
    register: Register,
  ) => {
    const id = await register(parsed)
    if (id === undefined) {
      return createValidationError({ fields: { username: 'Name taken' } })
    }
    reset()
    return createOutput({ id })
  },
})

export type SignupResult = Awaited<ReturnType<typeof submit>>

export function submitNative(data: FormData, register: Register) {
  const text = (name: string) => {
    const entry = data.get(name)
    return typeof entry === 'string' ? entry : ''
  }
  const value = { username: text('username'), password: text('password') }
  return submit({ value, native: true }, register)
}
```

Before calling `onSubmit`, `createServerSubmit` runs only form validators with an enabled `'server'` trigger. A failing validator prevents `onSubmit` from running. Use `validatorOutputs` for parsed values in the original validator order. Skipped positions contain `undefined`. The callback's `value` still holds the editable input.

`register` is the application's server-side function for creating an account. It returns the new account ID or `undefined` if the username is taken. The server passes it to `submit({ value }, register)`, which forwards it to `onSubmit` after the context. Supply trusted arguments and authorize writes on the server.

Return `createValidationError(...)` or a populated `createErrorMap()` for expected failures. Return `createOutput(data)` for typed success data, or finish without a value. Read `result.data` after narrowing on `result.success`. Let the application's error handling deal with exceptions and transport failures.

## Connect each submission path

| Path                               | Server call                                 | How the form receives the result                            |
| ---------------------------------- | ------------------------------------------- | ----------------------------------------------------------- |
| Hydrated form                      | `submit({ value }, register)`               | Return the entire result from the client form's `onSubmit`. |
| Browser POST that reloads the page | `submit({ value, native: true }, register)` | Pass the entire result to the new form as `serverState`.    |

**Hydrated submission.** Call `event.preventDefault()` before `form.handleSubmit()` so the browser does not also submit the form. Send only the editable values through the application's transport. Build the handler arguments on the server so the caller cannot opt into native restoration by sending a flag. Passing the entire client callback context would include the form API. Preserve the result through serialization, including on validation failure. Returning just `success` or `data` loses the form's errors and reset instructions.

For example, pass the following options to the existing adapter's form creation API. Here `send` is the application's typed request function. Import the server result type with `import type` so the client has no runtime dependency on the server module.

```ts
import { formOptions } from '@tanstack/form-core'
import { options } from './shared'
import type { Signup } from './shared'
import type { SignupResult } from './server'

export function clientOptions(
  send: (value: Signup) => Promise<SignupResult>,
  serverState?: SignupResult,
) {
  return formOptions({
    ...options,
    serverState,
    onSubmit: ({ value }) => send(value),
  })
}
```

**Native submission.** Give each control its field name. Decode the posted `FormData` into the editable shape before calling the handler. Set `native: true` in the server's browser POST path. After hydration, prevent the browser POST when calling the form's `handleSubmit()` to avoid sending twice. If the POST redirects, carry the result to the destination using the framework's request or session facilities and consume it once.

**Select safe values even on failure.** When you call `createServerSubmit` directly, omitting `getValuesToRestore` returns all submitted values on a native submission. `getValuesToRestore` synchronously selects a complete snapshot or returns `undefined` to use defaults. It can receive invalid input. The example keeps the original username and clears the password. Hydrated calls omit this snapshot.

Only the initial `serverState` restores a value snapshot. Later results can update errors and submission status while preserving edits. While a hydrated submission is pending, keep passing the previously applied `serverState` and wait until submission finishes before supplying a new result. After submission, rerendering with the previously applied `serverState` leaves the hydrated result in place. Read current errors and submission status from the form.

A server `reset()` restores the client's defaults when the form applies the result. Pass complete values to `reset(savedValues)` to replace the defaults, or use `reset(draft, { keepDefaultValues: true })` for temporary values. For nullable forms, `reset(null)` sets the value to `null`. Explicit resets bypass `getValuesToRestore`, so keep reset values, error details and success data safe for the browser.

By default, a reset keeps the submission outcome and clears the attempt count. Set `keepSubmissionAttempts: true` to retain the count. Set `discardSubmission: true` to clear the outcome and ignore subsequent reset calls for that submission.

## Build a reusable adapter

If several forms share a transport, let each caller define its validators with `formOptions` and pass the inferred options to the wrapper. Use `AnyFormOptions` only as a generic constraint. Annotating the shared options with it would erase their specific types.

```ts
import { createServerSubmit } from '@tanstack/form-core'
import type {
  AnyFormOptions,
  ServerSubmitHandler,
  ServerSubmitReturnFor,
} from '@tanstack/form-core'

export function createAdapter<
  TOptions extends AnyFormOptions,
  TResult extends ServerSubmitReturnFor<TOptions>,
  TArgs extends unknown[] = [],
>(options: TOptions, onSubmit: ServerSubmitHandler<TOptions, TResult, TArgs>) {
  const submit = createServerSubmit(options, { onSubmit })
  return (value: TOptions['defaultValues'], ...args: TArgs) =>
    submit({ value }, ...args)
}
```

`ServerSubmitHandler` derives the editable values and ordered validator outputs from the options. Let TypeScript infer `TResult` from the callback so the caller keeps the specific success data and validation errors. This wrapper accepts hydrated values and forwards trusted arguments on the server. If the adapter never forwards arguments, omit `TArgs` and the rest parameters.

## Check the integration

- Send invalid values directly to the server. Verify the write never runs and the form displays the returned issues.
- Submit a taken username with surrounding spaces. Check that the write receives the trimmed name, the native result preserves the original text and the serialized response contains no password value.
- Submit a valid name on each supported path. Check for one write, the returned ID, a cleared form and a visible success state.
