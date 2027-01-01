---
'@tanstack/form-core': minor
'@tanstack/vue-form': minor
---

Feat: Add `keepErrors` to `form.resetField()` and `field.reset()`. Enabling it retains any errors the field has.

BREAKING: The `field.reset` method now has an optional parameter. Direct assignments like `onClick={field.reset}` cause type errors.
