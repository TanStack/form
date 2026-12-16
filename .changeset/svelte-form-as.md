---
'@tanstack/svelte-form': minor
---

Feat(svelte): `form.as('form')` and `group.as('form')` return the attributes that wire a `<form>` element: its submit runs `handleSubmit` without reloading the page, its reset runs `reset`, and `novalidate` leaves validation to the form's validators instead of the browser's. The Svelte examples and guides use it in place of their own `onsubmit` handlers.
