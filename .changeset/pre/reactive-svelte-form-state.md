---
'@tanstack/svelte-form': minor
---

Feat(svelte): `form.state` is reactive, like `field.value` and `group.state`, so markup and `$derived` read it without `form.Subscribe` or `.current`: `{form.state.isSubmitSuccessful}`. Each key updates on its own, so a read of `isSubmitting` does not rerun while the user types.
