---
name: validation
description: 'Use when configuring TanStack Form validation in any adapter:
  submission and interaction timing, conditional checks, debouncing, async
  checks, cross-field rules, reusable validator policies, or error visibility.'
metadata:
  purpose: Configure validation timing, conditional and async checks, field errors, and error visibility through the shared form-core API.
  type: core
  library: '@tanstack/form-core'
  library_version: '2.0.0-alpha.4'
sources:
  - TanStack/form:packages/form-core/tests/FormApi/formOptions.public.test-d.ts
  - TanStack/form:packages/react-form/tests/public/group-events/*
  - TanStack/form:INVARIANTS.md
  - TanStack/form:packages/form-core/src/pipeline/validation/serverValidation.lib.ts
  - TanStack/form:packages/form-core/src/pipeline/validation/selection.lib.ts
  - TanStack/form:packages/form-core/src/validation/routedErrors.lib.ts
  - TanStack/form:packages/form-core/tests/validation-errors.test.ts
  - TanStack/form:docs/overview.md
  - TanStack/form:docs/framework/react/guides/showing-errors.md
  - TanStack/form:docs/framework/react/guides/handling-submissions.md
  - TanStack/form:examples/react/basic/src/index.tsx
  - TanStack/form:packages/form-core/src/FieldApi/FieldApi.public.ts
  - TanStack/form:packages/form-core/src/FieldApi/FieldApi.lib.ts
  - TanStack/form:packages/react-form/src/ReactForm/Components.public.ts
  - TanStack/form:packages/svelte-form/src/SvelteForm/createField.public.svelte.ts
  - TanStack/form:packages/form-core/src/pipeline/validation/validation.public.ts
  - TanStack/form:packages/form-core/src/pipeline/validation/formValidators.public.ts
  - TanStack/form:packages/form-core/src/pipeline/validation/ownerValidation.lib.ts
  - TanStack/form:packages/form-core/src/pipeline/validation/validationContext.lib.ts
  - TanStack/form:packages/form-core/src/pipeline/validation/ValidatorInstance.lib.ts
  - TanStack/form:packages/form-core/src/validation/results/errors.lib.ts
  - TanStack/form:packages/form-core/src/validation/results/results.public.ts
  - TanStack/form:packages/form-core/src/validation/state.public.ts
  - TanStack/form:packages/form-core/tests/validator-error-routing.test-d.ts
  - TanStack/form:packages/react-form/tests/public/validator-error-routing/*
  - TanStack/form:packages/form-core/src/pipeline/eventContext.lib.ts
  - TanStack/form:packages/form-core/src/pipeline/listeners/formListeners.public.ts
  - TanStack/form:packages/form-core/src/pipeline/listeners/listeners.public.ts
  - TanStack/form:packages/form-core/src/pipeline/listeners/listenerContext.lib.ts
  - TanStack/form:packages/form-core/src/pipeline/listeners/listeners.lib.ts
  - TanStack/form:packages/form-core/src/FieldApi/fieldEventPlan.lib.ts
  - TanStack/form:packages/form-core/src/submissionHandler.lib.ts
  - TanStack/form:packages/form-core/src/FormApi/errorVisibility.public.ts
  - TanStack/form:packages/form-core/tests/validation.test-d.ts
  - TanStack/form:packages/form-core/tests/validation/submitMetadata.test-d.ts
  - TanStack/form:packages/react-form/tests/public/submission-handling/SubmitMetadataEvents.test-d.tsx
  - TanStack/form:packages/react-form/tests/public/submission-handling/SubmitMetadataOrder.test-d.tsx
  - TanStack/form:packages/react-form/tests/public/submission-handling/SubmitMetadataEvents.tsx
  - TanStack/form:packages/react-form/tests/public/submission-handling/SubmitListenerChanges.tsx
  - TanStack/form:packages/react-form/tests/public/submission-handling/submit-metadata-events.spec.tsx
  - TanStack/form:packages/react-form/tests/public/error-visibility/*
  - TanStack/form:packages/react-form/tests/public/validation-execution/*
  - TanStack/form:packages/react-form/tests/public/submission-handling/group-submission.spec.tsx
---

Choose the validation scope, then configure when its validators run. Keep the application's adapter and rendering APIs.

## Configure form validators

```ts
import { formOptions } from '@tanstack/form-core'

export const profileOptions = formOptions({
  defaultValues: { name: '' },
  errorVisibility: ({ state, fieldState }) =>
    fieldState.meta.isBlurred || state.submissionAttempts > 0,
  validators: [
    {
      triggers: ['blur', 'change'],
      run: ({ value, createErrorMap }) =>
        createErrorMap({
          fields: { name: value.name.trim() ? undefined : 'Enter a name' },
        }),
    },
  ],
})
```

Pass these options to the adapter's form creation API. Its public package can also supply the core helpers. Keep callbacks inside a typed options declaration. Read [form options](../form-options/SKILL.md) when sharing configuration.

Use an ordered `validators` array of objects with `run`. This is the v2.0.0-alpha.4 API. The v1 `validators: { onChange, onChangeAsync }` configuration does not apply.

## Select events independently from submission

| Configuration                        | Behavior                                                                  |
| ------------------------------------ | ------------------------------------------------------------------------- |
| Omitted `triggers` or `triggers: []` | Runs only on submission by default.                                       |
| `triggers: ['change']`               | Also runs on value changes.                                               |
| `triggers: ['blur']`                 | Also runs on blur. Wire the input's blur handler.                         |
| `triggers: ['mount']`                | Also runs during initialization or mounting for that scope.               |
| `triggers: ['server']`               | Also runs a form validator when `createServerSubmit` receives values.     |
| `skipOnSubmit: true`                 | Skips client submission validation independently of interaction triggers. |
| `triggerDebounceMs: 300`             | Delays change and blur validation. Submission validation is immediate.    |

`triggers` is optional for form, field, and form-group validators. Do not put `'submit'` in `triggers`; submission has its own policy.

Only form validators with an enabled `'server'` trigger run on the server. Use `triggers: ['change', 'server']` to share a rule while typing and on the server. Even with `skipOnSubmit: true`, shared validators ship to the browser. Keep private rules in the server handler. Read [custom server submission](../custom-server-submission/SKILL.md) for transport and framework choices.

For a delay based on current form values, pass a callback such as `triggerDebounceMs: ({ value }) => value.name ? 300 : 0` to a form validator. Field and form-group validators also support delay callbacks. Repeated change or blur events restart the delay; mount, server, and submission validation are not delayed.

For validation after the first submission attempt, use a trigger condition:

```ts
import { createValidator, formOptions } from '@tanstack/form-core'
import { z } from 'zod'

const afterSubmit = createValidator({
  triggers: [
    'blur',
    {
      trigger: 'change',
      when: ({ formApi }) => formApi.state.submissionAttempts > 0,
    },
  ],
})

const schema = z.object({ email: z.email('Enter a valid email') })

export const contactOptions = formOptions.strictSchema(schema, {
  defaultValues: { email: '' },
  validators: [afterSubmit(schema)],
})
```

`createValidator` shares one scheduling policy. `createValidators` pairs an ordered tuple of policies with the same number of runners. Both helpers allow policies without `triggers` for submission-only validation. Keep validator and listener array lengths constant. Use `when` and `skipOnSubmit` for conditions instead of adding or removing entries.

Validator callbacks, predicates, and debounce callbacks receive read-only APIs. Read values through `state` or `getFieldValue` and return validation errors from the validator. Put dependent writes in a listener’s `run` callback.

Predicates and debounce callbacks must be synchronous and have no side effects. They can inspect values, touched state, or submission attempts. Their call count is unspecified. Validation-state reads in predicates have no ordering guarantee. Use `bailIfInvalid` when a check depends on earlier validation succeeding.

## Validate for the selected submission action

Form, field, and form-group validators receive the attempt's `meta` on submission. Narrow `context.event` to `'submit'` before using metadata that is required only for submission. Server validation has no submission metadata. Other client events receive `undefined`.

```ts
import { formOptions } from '@tanstack/form-core'

type SubmitMeta = { intent: 'save' | 'publish' }
const defaultSubmitMeta: SubmitMeta = { intent: 'save' }

export const articleOptions = formOptions({
  defaultValues: { title: '' },
  onSubmitMeta: defaultSubmitMeta,
  validators: [
    {
      skipOnSubmit: ({ meta }) => meta.intent === 'save',
      run: (context) => {
        if (context.event === 'submit' && !context.value.title.trim()) {
          return context.createErrorMap({
            fields: { title: 'Enter a title before publishing' },
          })
        }
        return undefined
      },
    },
  ],
})
```

This check allows saving an incomplete draft and requires a title when submitting with `{ intent: 'publish' }`. `skipOnSubmit` receives the captured `meta` directly. Handle null or undefined if the metadata type allows it. Change and blur predicates and debounce callbacks receive `undefined`, even when a listener causes those events during a submission.

Parent submission runs parent and field validators. Group submission runs that group's validators and fields. See [listeners](../listeners/SKILL.md) for submit events and side effects.

## Order inexpensive and expensive checks

```ts
import { formOptions } from '@tanstack/form-core'
import { z } from 'zod'

export function usernameOptions(
  isAvailable: (username: string, signal: AbortSignal) => Promise<boolean>,
) {
  return formOptions({
    defaultValues: { username: '' },
    validators: [
      {
        run: z.object({
          username: z.string().min(3, 'Enter three characters'),
        }),
        triggers: ['change'],
      },
      {
        triggers: ['change'],
        triggerDebounceMs: 300,
        bailIfInvalid: true,
        run: async ({ value, signal, createErrorMap }) => {
          const available = await isAvailable(value.username, signal)
          if (signal.aborted || available) return undefined
          return createErrorMap({ fields: { username: 'Username is taken' } })
        },
      },
    ],
  })
}
```

`run` accepts synchronous and asynchronous functions. There is no separate async-validator slot. Forward the context's `signal` to cancellable work such as `fetch`.

`bailIfInvalid: true` skips that validator and subsequent validators when earlier validation fails. Put the inexpensive checks first. Debouncing does not replace submission validation. Form-level mount validation runs during construction and has a different context without `formApi` or a client abort signal.

## Choose field or form errors

For a field validator, return a message, an issue object with `message`, or an array of either. Return `undefined`, `null`, or `false` for success. Field errors are exposed as issue objects through `field.errors`.

For a form validator, return a form message for a form-wide error. Use the context's `createErrorMap` to target fields, as in the examples above. Use canonical paths such as `users[0].name`.

Form and form-group validators support `fieldErrorTarget` for field errors from direct schemas and returned error maps, including maps built with `createErrorMap` or the schema parsing helpers:

| `fieldErrorTarget`  | Destination of field errors                    |
| ------------------- | ---------------------------------------------- |
| `'field'` (default) | Their corresponding fields.                    |
| `'field-and-self'`  | Their fields and the validating form or group. |
| `'self'`            | Only the validating form or group.             |

Routing happens after the callback returns, so inspect and edit the map before returning it. Existing `form` errors stay on the form or group. When adding field errors there, they follow existing owner errors in field-entry order. Group maps use group-relative paths. Inferred error types follow the selected destinations; a union or optional target includes the possible destinations.

Ordinary returned issues or issue arrays remain form or group errors, even when an issue has a `path`. Use a schema or an error map to target fields. Field validators report all errors on their own field and do not support `fieldErrorTarget`. Routing leaves successful `createOutput` data unchanged and does not apply to errors returned by `onSubmit`.

A group validator can watch a field outside the group. On the `address` group, use `watchFields: ['country']` and read `formApi.getFieldValue('country')`. Watches use full form paths. Use `groupApi.getFieldValue('city')` for the group’s own city and `fieldApi?.name` to identify the field that triggered validation.

For a cross-field rule on one field, set that validator's `watchFields` to the other field paths. Its `run` still receives its own field's value; read the other values from `formApi`. Use a form validator and an error map when the rule belongs to the complete form.

For schemas, transforms, or custom parsing, read [schema validation](../schema-validation/SKILL.md). Do not change form values inside a validator. Use [listeners](../listeners/SKILL.md) for dependent field updates and other event-driven side effects.

## Control error visibility separately

`errorVisibility` controls exposed errors and invalid flags. It does not change validity or permit submission. With no policy, errors are exposed immediately. A field can override the form policy.

Use `fieldState.meta.isBlurred`, `isTouched`, and `state.submissionAttempts` to express interaction policies. Use `createErrorVisibility` to share a policy across forms. Keep an inline callback when it needs the consuming form's typed values.

## Check the result

Check invalid and valid submission, each configured interaction trigger, and any conditional or async path. Verify that hidden errors still block submission. Confirm that changing a watched field checks the dependent field. Display messages with `error.message`.

The [basic example](https://github.com/TanStack/form/blob/main/examples/react/basic/src/index.tsx), [public validation types](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/validation.public.ts), [form validator types](https://github.com/TanStack/form/blob/main/packages/form-core/src/pipeline/validation/formValidators.public.ts), and [public error-visibility tests](https://github.com/TanStack/form/tree/main/packages/react-form/tests/public/error-visibility) establish these rules for v2.0.0-alpha.4.
