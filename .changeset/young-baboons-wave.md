---
"@tanstack/angular-form": patch
"@tanstack/form-core": patch
"@tanstack/form-devtools": patch
"@tanstack/lit-form": patch
"@tanstack/preact-form": patch
"@tanstack/react-form": patch
"@tanstack/solid-form": patch
"@tanstack/svelte-form": patch
"@tanstack/vue-form": patch
---

BREAKING: Reverted the v2 change of naming `store` as `atom`. Access the store like in v1 through `field.store`, `form.store` and `group.store`
