---
name: start-server-functions
description: Use when submitting React TanStack Form through TanStack Start
  server functions, handling a native form POST in a Start route, or restoring
  values and field errors after a Start redirect.
metadata:
  purpose: Connect TanStack Form to a Start server function and return native submission state through a redirect or route loader.
  type: framework
  framework: TanStack Start
  library: '@tanstack/react-form-start'
  library_version: '2.0.0-alpha.4'
requires: []
sources:
  - TanStack/form:INVARIANTS.md
  - TanStack/form:packages/react-form-start/package.json
  - TanStack/form:packages/react-form-start/src/*
  - TanStack/form:packages/react-form-start/tests/public/start-submit/*
  - TanStack/form:examples/react/tanstack-start/src/form.ts
  - TanStack/form:examples/react/tanstack-start/src/example/*
  - TanStack/form:examples/react/tanstack-start/src/routes/index.tsx
  - TanStack/form:examples/react/tanstack-start/src/components/TextField.tsx
  - TanStack/form:examples/react/tanstack-start-handler/src/example/*
  - TanStack/form:examples/react/tanstack-start-handler/src/routes/index.tsx
  - TanStack/form:packages/form-core/src/FormApi/formServerState.public.ts
  - TanStack/form:packages/form-core/src/FormApi/formServerState.lib.ts
  - TanStack/form:packages/form-core/src/pipeline/validation/serverValidation.lib.ts
  - TanStack/form:packages/form-core/src/pipeline/validation/selection.lib.ts
  - TanStack/form:packages/react-form/tests/public/server-submit/*
  - TanStack/form:packages/react-form-start/skills/start-server-functions/assets/**
---

Use `@tanstack/react-start` in the adapter’s peer dependency range of `^1.168.25`.

Import `createStartForm` from `@tanstack/react-form-start` and call it once in `src/form.ts`. Export the returned `createStartSubmit` for your actions. For route POSTs and hydrated-only forms, the default settings are enough.

```ts
import { createStartForm } from '@tanstack/react-form-start'

export const { createStartSubmit } = createStartForm({})
```

For redirects, [form.ts](assets/form.ts) shows how to configure cookie protection instead. This example uses `iron-session` 9 and reads `SESSION_SECRET` during the request. Set it to the same random secret of at least 32 characters on all servers.

Choose how a browser without JavaScript should submit. All three choices use `onSubmit: useFormSubmit(submitSignup)` in `useForm`. Import the hook from `@tanstack/react-form-start`. It returns the callback directly.

| Browser behavior                                | Handler after `createStartSubmit(options).handler(...)` | Native result                                             |
| ----------------------------------------------- | ------------------------------------------------------- | --------------------------------------------------------- |
| POST to a server function and redirect          | Append `.withServerFn(...)`                             | Persist the result and read it in the destination loader. |
| POST to the current page and render it directly | Append `.withRouteHandler(...)`                         | Pass the result through the route's server context.       |
| Only submit after hydration                     | Use the handler as is                                   | Omit the native action and loader state.                  |

## Share validation and submission

For the complete redirect example, read [form.ts](assets/form.ts), [form-options.ts](assets/example/form-options.ts), [actions.ts](assets/example/actions.ts) and [routes/index.tsx](assets/routes/index.tsx) together. The paths are relative to the app’s `src` directory.

In `src/example/form-options.ts`, use `triggers: ['change', 'server']` to check the minimum username length while typing and again on the server. For hydrated calls, the server function's `.validator` checks that the request has its own `value` property. Validate the contents before using them. Only form validators with an enabled `'server'` trigger validate the submitted values on the server. Keep the same validator order in React and on the server. This example uses Zod, but the project's existing Standard Schema provider can supply the schema.

**Shared validators ship to the browser.** Even with `triggers: ['server']`, a validator runs on client submit by default. Adding `skipOnSubmit: true` skips that check but leaves the validator in the client bundle.

In `src/example/actions.ts`, import `createStartSubmit` from `../form` and call `createStartSubmit(options).handler(onSubmit)`. Keep database access and private rules in a server-only module that `onSubmit` calls. If a large schema is only needed on the server, import it there and parse `value` before saving.

For a hydrated-only form with data supplied by Start middleware, declare extra parameters after the submission context in `onSubmit`. For example, if authentication middleware supplies a user ID, register the middleware with `.middleware([auth])` and forward the ID with `.handler((ctx) => signup(ctx, ctx.context.userId))` and read the ID as the second argument of `onSubmit`. Keep the matching `.validator(signup.validator)` on the server function.

The example shares the length check and reserves `admin` in the server `onSubmit`. Check availability using the trimmed name from `validatorOutputs[0].username`. Return `createValidationError({ fields: { username: 'Name taken' } })` to reject a submission. After saving, `reset()` clears the input and retains success.

Both native strategies require `decode(formData)` to produce the editable value shape and `getValuesToRestore(value)` to select what the browser receives. Return a complete safe snapshot, blanking sensitive fields such as passwords, or `undefined` for defaults. A reset bypasses `getValuesToRestore`. Keep reset values, errors and success data safe to return too. A decoder rejection stops submission before the server validators run.

## POST to the server function and redirect

Finish `actions.ts` with the following code. Here `signup` is the shared handler and `native` contains the decoder and restoration policy. Pair the selected handler with its own `.validator`. For a native POST to `submitSignup.url`, `onResult` must return a response or throw a redirect. The handler saves native results before calling `onResult` by default. Set `persist: false` to skip saving or `persist: ({ result }) => !result.success` to save only failed submissions. Hydrated calls return the result directly and skip both persistence and `onResult`.

Give each form a distinct `cookieId`. When applications share a domain, set a different `cookie.prefix` in each application’s `createStartForm` call. The cookie expires after 60 seconds by default. Set `cookie.maxAgeSeconds` in `createStartForm` to change that lifetime. The reader deletes the cookie on read. By default the cookie is unsigned plaintext. The browser can read and modify it. Never use restored state for authorization.

Set `cookie.protection` in `createStartForm` to share `seal` and `open` across forms. A form can override these callbacks with `cookieProtection` in `withServerFn`. Both callbacks can be asynchronous. Seal the serialized payload and return the original string from `open`, or `undefined` if verification fails. For example, use `sealData` and `unsealData` from `iron-session` with a server-only secret.

Keep the entire result small. Saving oversized state throws a `RangeError`. Use a route POST for larger results.

```ts
import { redirect } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'

const handler = signup.withServerFn({
  ...native,
  cookieId: 'signup',
  onResult: () => {
    throw redirect({ to: '/', statusCode: 303 })
  },
})

export const submitSignup = createServerFn({ method: 'POST' })
  .validator(handler.validator)
  .handler(handler)

export const getSignupState = createServerFn().handler(handler.getServerState)
```

In `src/routes/index.tsx`, use `loader: () => getSignupState()` and read the result with `Route.useLoaderData()`. Pass it directly as `serverState` so the form can restore values, errors and submission status. Set `method="post"` and `action={submitSignup.url}` on the form. Give each input `name={field.name}` and render messages from `field.errors`. After hydration, call `event.preventDefault()` in the submit handler and let `form.handleSubmit()` send the values. If the loader revalidates during a hydrated submission, wait until the submission finishes before passing a new `serverState` result. The Start hook wraps them as `{ data: { value } }` and returns the server result.

## POST to the current route instead

Replace the redirect section of `actions.ts` with this version. Only the route strategy accepts a programmatic server function call with `FormData`.

```ts
const handler = signup.withRouteHandler(native)

export const submitSignup = createServerFn({ method: 'POST' })
  .validator(handler.validator)
  .handler(handler)
```

In `index.tsx`, remove the `getSignupState` import and the form's `action` attribute. Keep `method="post"` and the same component. Replace the route declaration so the loader receives the POST result without a cookie.

```tsx
export const Route = createFileRoute('/')({
  server: {
    handlers: {
      POST: async ({ request, next }) => {
        const serverState = await submitSignup({
          data: await request.formData(),
        })
        return next({ context: { serverState } })
      },
    },
  },
  loader: ({ serverContext }) => serverContext?.serverState,
  component: SignupForm,
})
```

For hydrated-only submission, skip `native` and use `.validator(signup.validator).handler(signup)` on the POST server function. Remove the loader, `serverState`, and native form attributes. Keep the event handler and the hook.

## Check the result

Submit a short name without JavaScript to check server validation. Try `" admin "` with and without JavaScript and verify that the field shows the server error and retains its editable value. For a redirect, reload once more and confirm the result has been consumed. Submit a valid name and verify one write, cleared input and retained success status.
