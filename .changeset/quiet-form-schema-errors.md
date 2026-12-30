---
'@tanstack/form-core': patch
---

Stop re-rendering fields and form state when a form-level validator returns the same errors again, as Zod schemas do on every run.
