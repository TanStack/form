---
'@tanstack/svelte-form': minor
---

BREAKING(svelte): `form.Subscribe`, `form.useSelector`, `group.Subscribe` and the field group's `Subscribe` are removed. Every object reads its state reactively instead: `form.state`, `group.state` and `group.value`, `field.value` and `field.meta`, and the new `fields.state` (the state of the field group's form) and `fields.value` (the values of the field group). An `ArrayField` updates when its items are added, removed or moved: set `subscribeToMeta` when its snippet also reads `field.meta`, such as `field.meta.isBlurred`.
