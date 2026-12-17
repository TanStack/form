---
'@tanstack/form-core': minor
'@tanstack/vue-form': patch
---

BREAKING: a reset while `onSubmit` runs no longer cancels the outcome of the submission. Its errors still don't apply and its `signal` still aborts, but `isSubmitting` stays `true` until `onSubmit` finishes, and `isSubmitSuccessful` then follows its outcome, so `formApi.reset(value)` inside `onSubmit` keeps the success.

Feat: `reset(values, { keepErrors: true })`, `resetField(name, { keepErrors: true })` and `field.reset({ keepErrors: true })` restore values only and keep errors, such as a password after a failed sign-in.
