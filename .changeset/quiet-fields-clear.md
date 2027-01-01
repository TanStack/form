---
'@tanstack/form-core': patch
---

Clear stale form-level and field-level sync `onBlur` errors when a field value changes, consistent with `onSubmit` error handling, while leaving async, group-distributed, and manual `onBlur` errors untouched.
