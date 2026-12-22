---
'@tanstack/svelte-form': minor
---

Feat(svelte): `createFormHook`, `createAppForm` and `appFormOptions` check registered components in types. The `fieldComponents` of one form may add to a namespace of the hook, or replace one of its components with one that fits where the hook's is used, so the hook's form components keep the field components they use. No form component may take the name of a member of the form, a form group or a field group, such as `Field` or `state`, and no field component may take the name of a member of the field, such as `handleChange`. Before, such a clash gave no error, and one of the two was lost.
