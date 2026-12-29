---
'@tanstack/form-core': patch
---

Stop re-rendering fields and form state when a form-level validator returns the same errors again, as Standard Schema validators do on every run.
