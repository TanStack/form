---
'@tanstack/svelte-form': minor
---

BREAKING: registered field components are no longer on the field API. Render them on the form, a form group or a field group by the `name` of their field: `<form.TextField name="title" label="Title" />` in place of `<form.Field name="title">` with `<field.TextField label="Title" />` in its snippet. `form.Field` and its snippet stay for markup of your own, such as the items of an array. `TanStackFieldApi` drops its last type parameter.
