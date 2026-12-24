---
'@tanstack/form-core': patch
---

Remove deleted fields from `form.state.fieldMeta`, so a form can be submitted again after `clearValues` or `deleteField` removes its only invalid field.
