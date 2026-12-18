---
name: nextjs-server-actions
description: Use when connecting React TanStack Form to Next.js Server Actions,
  validating submissions on the server in Next.js, or restoring form values
  and field errors before hydration in the App Router.
metadata:
  purpose: Submit typed values and native FormData through the same Next.js Server Actions and restore the result in React.
  type: framework
  framework: Next.js
  library: '@tanstack/react-form-nextjs'
  library_version: '2.0.0-alpha.4'
requires: []
sources:
  - TanStack/form:packages/react-form-nextjs/src/*
  - TanStack/form:packages/react-form-nextjs/tests/public/next-actions/*
  - TanStack/form:packages/react-form-nextjs/tests/public/form-submit/*
  - TanStack/form:examples/react/nextjs/src/example/*
  - TanStack/form:examples/react/nextjs/src/components/TextField.tsx
  - TanStack/form:examples/react/next-server-actions/src/example/*
  - TanStack/form:examples/react/next-server-actions/src/components/NumberField.tsx
  - TanStack/form:examples/react/next-server-actions-zod/src/example/*
  - TanStack/form:packages/form-core/src/FormApi/formServerState.public.ts
  - TanStack/form:packages/form-core/src/FormApi/formServerState.lib.ts
  - TanStack/form:packages/form-core/src/pipeline/validation/serverValidation.lib.ts
  - TanStack/form:packages/form-core/src/pipeline/validation/selection.lib.ts
  - TanStack/form:packages/react-form/tests/public/server-submit/*
  - TanStack/form:packages/react-form-nextjs/skills/nextjs-server-actions/assets/*
---

Share the form options between the Client Component and the Server Actions. Use React 19, `@tanstack/react-form` and `@tanstack/react-form-nextjs`. Import shared `formOptions` from a matching direct dependency on `@tanstack/form-core`. This keeps client hooks out of the Server Action module graph when building with webpack. The example uses Zod. Keep the project's existing schema provider.

Read the three linked files together for a working example. Place them in the same directory and render `<SignupForm />` from the page.

## Validate both submission paths

In [form-options.ts](assets/form-options.ts), use `triggers: ['change', 'server']` to check the minimum username length while typing and again in the Server Action. Only form validators with an enabled `'server'` trigger run in the action. Keep the validator order identical on both sides so the form can match returned errors to validators.

**The Client Component imports the shared validators.** Even with `triggers: ['server']`, a validator runs on client submit by default. Adding `skipOnSubmit: true` skips that check but leaves the validator in the client bundle.

In [actions.ts](assets/actions.ts), call `createNextActions(options, { decode, getValuesToRestore, onSubmit })` and export the two async functions from a `'use server'` module. After hydration, `submit(value)` receives editable values directly. For a native submission, `action(previousState, formData)` calls `decode` first. Decode named controls into the editable shape, including any numeric or nested fields. For example, if a number input uses `valueAsNumber` after hydration, convert its native text entry to a number too. Handle an empty entry explicitly so it cannot silently become zero. Both paths validate before calling `onSubmit`.

Keep database access and private rules inside the Server Action. If a large schema is only needed on the server, import it in the `'use server'` module and parse `value` in `onSubmit`.

The example shares the length check and reserves `admin` in the server `onSubmit`. Check availability using the trimmed name from `validatorOutputs[0].username`. Return `createValidationError({ fields: { username: 'Name taken' } })` for a rejected name. After saving, `reset(undefined, { keepSubmitStatus: true })` clears the input and retains success. A thrown decoder error rejects the action before validation, so represent ordinary missing input in a shape the schema can validate.

**Native submissions require both `decode` and `getValuesToRestore`.** The latter receives the decoded values even when validation fails. Choose what the browser can restore.

- Return a complete, safe snapshot such as `({ username }) => ({ username, password: '' })` to preserve only the username.
- Use `getValuesToRestore: () => undefined` to start from the form defaults.
- Use `getValuesToRestore: (value) => value` only when every decoded field is safe to return.

A requested reset bypasses `getValuesToRestore`. Keep reset values, error messages and any data returned through `createOutput` safe for the browser.

## Connect the Client Component

In the Client Component [form.tsx](assets/form.tsx), pass both functions to `useFormSubmit`. Spread the hook's result after the shared options so `useForm` receives `serverState` and `onSubmit`.

```tsx
'use client'

import { useForm } from '@tanstack/react-form'
import { useFormSubmit } from '@tanstack/react-form-nextjs'
import * as actions from './actions'
import { options } from './form-options'

export function SignupForm() {
  const submit = useFormSubmit(actions)
  const form = useForm({ ...options, ...submit })
  return (
    <form
      action={submit.action}
      onSubmit={(event) => {
        event.preventDefault()
        void form.handleSubmit().catch(console.error)
      }}
    >
      {/* Named controls and submit button */}
    </form>
  )
}
```

Prevent the browser POST when the hydrated submit handler takes over. Set `name={field.name}` on each input for native submission and render messages from `field.errors`.

For a hydrated-only form, omit `decode` and `getValuesToRestore`. Export just `submit`, use `onSubmit: ({ value }) => submit(value)` in `useForm`, and keep the event handler without an HTML action. Return the whole promise so TanStack Form receives the result. The Next.js hook requires both functions.

## Check the result

- Try a short name through the native action. A missing input `name` or incorrect decoder loses the value before it reaches the schema.
- Submit `" admin "` on both paths. The server should reject the trimmed name, show the field error, and keep the editable username. Check the native response for sensitive data.
- Submit a valid name. Expect one write, a cleared input and the success message. The reset keeps submit status explicitly. Read current status from the form since the hook's `serverState` tracks only the action path.
