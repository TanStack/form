---
'@tanstack/vue-form': patch
---

Add explicit types to `Field`, `FormGroup` and `useFormGroup` so the published declarations import only from `vue`, never from Vue's internal `@vue/runtime-core` or `@vue/reactivity` packages.
