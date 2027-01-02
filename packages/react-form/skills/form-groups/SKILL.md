---
name: form-groups
description: Use when building multi-step React TanStack Form wizards with
  per-step validation, scoped form-group submission, or final validation across
  unmounted steps.
metadata:
  purpose: Build multi-step React forms with scoped step validation and complete final submission.
  type: framework
  framework: React
  library: '@tanstack/react-form'
  library_version: '2.0.0-alpha.4'
requires: []
sources:
  - TanStack/form:packages/react-form/tests/public/group-events/*
  - TanStack/form:INVARIANTS.md
  - TanStack/form:packages/form-core/src/FormApi/FormApi.public.ts
  - TanStack/form:packages/form-core/src/FormGroupApi/formGroupReset.lib.ts
  - TanStack/form:packages/form-core/src/FormApi/formReset.lib.ts
  - TanStack/form:packages/form-core/src/FormApi/formSubmit.public.ts
  - TanStack/form:packages/form-core/src/FieldApi/fieldState.lib.ts
  - TanStack/form:packages/form-core/src/FieldApi/fieldTraversal.lib.ts
  - TanStack/form:packages/form-core/src/FieldApi/fieldTree.lib.ts
  - TanStack/form:packages/form-core/src/FormGroupApi/formGroupState.lib.ts
  - TanStack/form:packages/react-form/tests/public/touched-state/SubmissionTouch.tsx
  - TanStack/form:packages/react-form/tests/public/touched-state/touched-state.spec.tsx
  - TanStack/form:packages/react-form/tests/public/submission-handling/submission-errors.spec.tsx
  - TanStack/form:packages/react-form/tests/public/submission-handling/submission-cleanup.spec.tsx
  - TanStack/form:packages/react-form/tests/public/submission-handling/GroupSubmissionErrors.tsx
  - TanStack/form:packages/react-form/tests/public/submission-handling/UnmountGroupSubmission.tsx
  - TanStack/form:examples/react/multi-step-wizard/src/features/wizard/*
  - TanStack/form:packages/form-core/src/FormGroupApi/FormGroupApi.public.ts
  - TanStack/form:packages/form-core/src/FieldApi/fieldOptions.lib.ts
  - TanStack/form:packages/form-core/src/types.lib.ts
  - TanStack/form:packages/form-core/src/submissionHandler.lib.ts
  - TanStack/form:packages/form-core/src/validation/state.public.ts
  - TanStack/form:packages/form-core/src/pipeline/validation/validation.public.ts
  - TanStack/form:packages/react-form/tests/public/validator-error-routing/*
  - TanStack/form:packages/react-form/src/ReactForm/Components.public.ts
  - TanStack/form:packages/react-form/src/ReactForm/Components.lib.tsx
  - TanStack/form:packages/react-form/tests/FormGroup.test-d.tsx
  - TanStack/form:packages/react-form/tests/public/field-state/FieldOwners.test-d.tsx
  - TanStack/form:packages/react-form/tests/public/validation-errors/GroupErrors.test-d.tsx
  - TanStack/form:packages/react-form/tests/public/validation-execution/GroupFieldValidatorOwners.test-d.tsx
  - TanStack/form:packages/react-form/tests/public/validation-execution/GroupFieldValidatorOwners.tsx
  - TanStack/form:packages/react-form/tests/public/validation-execution/group-field-validator-owners.spec.tsx
  - TanStack/form:packages/react-form/tests/public/validation-execution/PendingFieldValidation.tsx
  - TanStack/form:packages/react-form/tests/public/validation-execution/can-submit.spec.tsx
  - TanStack/form:packages/react-form/tests/public/submission-handling/SubmitMetadata.test-d.tsx
  - TanStack/form:packages/react-form/tests/public/submission-handling/SubmitMetadataEvents.test-d.tsx
  - TanStack/form:packages/react-form/tests/public/submission-handling/SubmitMetadataForm.tsx
  - TanStack/form:packages/react-form/tests/public/submission-handling/submit-metadata.spec.tsx
  - TanStack/form:packages/react-form/tests/public/submission-handling/SubmitMetadataEvents.tsx
  - TanStack/form:packages/react-form/tests/public/submission-handling/submit-metadata-events.spec.tsx
  - TanStack/form:packages/react-form/tests/public/submission-handling/group-submission.spec.tsx
---

Keep one parent form mounted for the whole wizard. Put each step's values under its own path, then render that step with `form.FormGroup`. This workflow needs no other skill.

## Validate a step before advancing

Use the project's existing schema provider. This example uses Zod, as the repository's wizard does. Keep the complete schema on the parent form so final validation includes unmounted steps.

```tsx
import { useState } from 'react'
import { useForm } from '@tanstack/react-form'
import { z } from 'zod'

const addressSchema = z.object({
  street: z.string().min(1, 'Street is required'),
})

export function CheckoutWizard() {
  const [step, setStep] = useState<'shipping' | 'billing'>('shipping')
  const [message, setMessage] = useState('')
  const form = useForm({
    defaultValues: {
      shipping: { street: '' },
      billing: { street: '' },
    },
    validators: [
      {
        run: z.object({ shipping: addressSchema, billing: addressSchema }),
      },
    ],
    onSubmit: ({ value }) => {
      console.log('Save the complete checkout', value)
      setMessage('Checkout saved')
    },
    onSubmitInvalid: () => {
      setMessage('Check every step and try again')
    },
  })

  return (
    <>
      <form.FormGroup
        key={step}
        name={step}
        validators={[{ triggers: ['blur'], run: addressSchema }]}
        onSubmit={async () => {
          setMessage('')
          if (step === 'shipping') {
            setStep('billing')
          } else {
            await form.handleSubmit()
          }
        }}
      >
        {(group) => (
          <form
            onSubmit={(event) => {
              event.preventDefault()
              event.stopPropagation()
              group.handleSubmit().catch(console.error)
            }}
          >
            <h2>{step === 'shipping' ? 'Shipping' : 'Billing'}</h2>
            <group.Field name="street">
              {(field) => (
                <>
                  <label>
                    Street
                    <input
                      name={field.name}
                      value={field.value}
                      onChange={(event) =>
                        field.handleChange(event.target.value)
                      }
                      onBlur={field.handleBlur}
                      aria-invalid={field.meta.isInvalid}
                    />
                  </label>
                  {field.errors.map((error) => (
                    <span key={error.message} role="alert">
                      {error.message}
                    </span>
                  ))}
                </>
              )}
            </group.Field>
            <group.Subscribe selector={(state) => state.isSubmitting}>
              {(isSubmitting) => (
                <>
                  {step === 'billing' && (
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => setStep('shipping')}
                    >
                      Back
                    </button>
                  )}
                  <button type="submit" disabled={isSubmitting}>
                    {step === 'shipping' ? 'Next' : 'Save'}
                  </button>
                </>
              )}
            </group.Subscribe>
          </form>
        )}
      </form.FormGroup>
      <p role="status">{message}</p>
    </>
  )
}
```

This example subscribes to `isSubmitting` so users can retry after a failed submission. If editing a field revalidates the step, you can disable Next during validation and while the step has errors. To do so, select `state.canSubmit` in `group.Subscribe` and use `disabled={!canSubmit}` on Next. Keep Back available while the step has errors.

The two address steps have the same value shape, so they share one rendered group and schema. Use distinct group components and schemas when steps have different fields. Keep a stable React key per step when switching group names at the same render position.

`group.handleSubmit()` validates the group's fields and group validators. Invalid results prevent its `onSubmit` callback, so navigation belongs in that callback. Group submission leaves unrelated fields and parent validators out of that attempt. Omit `triggers` or use `triggers: []` for submission-only validation. This applies to form, field, and form-group validators; `skipOnSubmit` controls whether they run on submission.

The last group's callback awaits `form.handleSubmit()`. Only the parent's `onSubmit` saves the complete form. A successful group submission does not prove the complete form is valid. Do not use the group's `isSubmitSuccessful` to declare the wizard complete.

## Pass submission metadata between steps

Configure the metadata type and default with the parent form's `onSubmitMeta` option. Groups inherit that type and use the parent's current default when `group.handleSubmit()` omits metadata or receives `undefined`. A group cannot configure its own metadata default.

Call `group.handleSubmit(metadata)` to override it for that attempt. Group validators, participating field validators and submit listeners, `onSubmit`, and `onSubmitInvalid` receive the captured metadata. This includes subfields rendered through either the form or group API. Group submission still excludes parent validators and parent submit listeners.

A group override does not change the parent's default. To carry the action into final parent submission, forward it explicitly from the group's callback: `onSubmit={async ({ meta }) => { await form.handleSubmit(meta) }}`. Load `@tanstack/form-core#form-options` for typed defaults and `@tanstack/form-core#validation` for event narrowing and conditional checks.

## Keep paths and lifecycle scoped

For a group named `shipping`, `<group.Field name="street">` edits `shipping.street`. Rendering `<form.Field name="shipping.street">` is also supported. Render only one field consumer for that path.

Pass group-wide `validators` and `listeners` directly to `form.FormGroup`. Their `watchFields` use full form paths, including for dependencies outside the step.

For fields rendered through `group.Field` or `group.ArrayField`, validator and listener `watchFields` paths are relative to the group. Their validator callbacks receive the field's value, while `formApi` and `fieldApi.form` refer to the root form and preserve its value types. Read submission metadata from the callback’s `meta`. For example, a shipping field can watch `street` and read it through `formApi.getFieldValue('shipping.street')`. Subfields rendered through `form.Field` use full form paths for watches too.

Group validator values, submission `value`, schema issue paths, and error-map field paths are relative to the group. A group error targets `street`. A parent form error targets `shipping.street`. The `form` entry in a group error map targets the group itself.

Keep groups as siblings. Do not nest form groups or render a field at the group's own path. Unmount the group's rendered subfields with the group. The mounted parent retains values across step navigation, so Back does not require copying or resetting data.

`form.FormGroup` provides an API through its render callback. It does not render an HTML form. Use the callback's HTML `<form>` for Enter-key and submit-button handling, as above. Do not nest HTML forms. Back and other navigation buttons need `type="button"`.

## Cover final validation and errors

Parent form submission does not execute group validators, even for mounted groups. Field validators from unmounted steps are also unavailable. Keep a parent validator that checks the entire value shape. Reuse the step schemas there, then add any rules that compare different steps.

The example reports a failed final submission and provides Back navigation. For a longer wizard, route users to the failing step or provide an error summary. Keep the parent form mounted during that navigation.

Render step status with `group.Subscribe` or `useSelector(group.store, selector)`. Its state has group-relative `values`, `errors`, `submissionAttempts`, and submission flags. `form.Subscribe` reports parent state. Imperative reads of `group.state` do not subscribe React. Read [subscriptions](../subscriptions/SKILL.md) when choosing a reactive read.

In the group's `onSubmit` or `onSubmitInvalid`, call `reset()` to restore this step's defaults and keep its submission outcome. Pass the complete group value to `reset(savedGroupValues)` to replace just this step's defaults. Use `reset(draft, { keepDefaultValues: true })` for temporary values.

A direct `group.reset()` clears the group's outcome. Pass options second, as in `group.reset(undefined, { keepSubmission: true })`, to retain it. The group's `isSubmitted` records completion, including failure, and `isSubmitSuccessful` records success. Add `keepSubmissionAttempts: true` independently to keep the count and its effect on touched fields. A parent `form.reset()` clears every group's submission state even when the parent keeps its own status and attempts.

In the group's `onSubmit`, report server validation failures by returning the result of `createErrorMap` or `createValidationError`, or a schema parsing result's `errors`. Merely calling a helper does not report its errors. Render group-level messages through `group.Subscribe` selecting `state.errors`, and field messages through `field.errors`.

Group validators support `fieldErrorTarget` for schema issues and returned error maps. Its default is `'field'`; `'field-and-self'` also reports field errors on the group, and `'self'` reports them only on the group. This option does not reroute errors returned by the group's `onSubmit`. Load `@tanstack/form-core#validation` for routing and inferred error types, or `@tanstack/form-core#schema-validation` for parsing helpers.

When no group-level error type is inferred, `group.state.errors` and subscribed errors fall back to `ValidationIssue[]`. This includes groups without validators and groups whose validators report only subfield errors. Specific inferred group-level error types retain their custom properties.

Validation failures resolve `handleSubmit()` with formatted errors. Exceptions reject unless `onSubmitInvalid` calls `preventThrow()`. Handle the promise at the event boundary. Do not advance only because the promise resolved: reset or cancellation can also return an empty error array. Use the validated `onSubmit` callback for advancing.

Submission `value` is the group's captured input. Parsed or transformed group data comes from its positional `validatorOutputs`. For provider setup or transformed outputs, load `@tanstack/form-core#schema-validation` through Intent. For conditional triggers, async checks, or error visibility, load `@tanstack/form-core#validation`.

For reusable sections mapped into different form shapes, read [field groups](../field-groups/SKILL.md). That feature does not create a submission boundary. Preserve an existing application form hook and registered controls. Read [app forms](../app-forms/SKILL.md) only when configuring those controls.

## Check the wizard

- Submit an empty step and confirm it stays visible with field errors.
- Fill the current step and confirm Next works while later steps remain invalid.
- Edit the next step, go Back, and confirm both steps retain their values.
- Invalidate an earlier step through the public form API after it unmounts. Confirm final submission still blocks saving.
- Submit valid data and confirm the parent callback receives the complete form exactly once.
- Check both group-relative and parent-qualified error paths when adding server errors.

The [wizard example](https://github.com/TanStack/form/tree/main/examples/react/multi-step-wizard/src/features/wizard), [public group API](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormGroupApi/FormGroupApi.public.ts), and [submission checks](https://github.com/TanStack/form/blob/main/packages/react-form/tests/public/submission-handling/group-submission.spec.tsx) establish these patterns for v2.0.0-alpha.4.
