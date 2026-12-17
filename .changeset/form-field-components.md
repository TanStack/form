---
'@tanstack/svelte-form': minor
'@tanstack/form-core': patch
---

Feat(svelte): `useAppForm` and `appFormOptions` take `fieldComponents` of their own, which join the ones of `createFormHook` on the fields of that form, so a page loads only the components its forms use
