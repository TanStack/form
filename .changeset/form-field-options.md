---
'@tanstack/svelte-form': minor
---

Feat(svelte): a field component with an `options` prop takes, on the form, only options whose `value` the field holds, so `<form.SelectField name="build" options={…} />` checks the options against the literal values of `build`. The options stay generic: wherever the component's own option appears in its props, in `options`, in sections such as `groups`, or as the parameter of a snippet, it takes the caller's option, with all its keys
