---
'@tanstack/form-core': patch
---

Apply the field errors returned by a sync form-level validator in one store update, not one update per field. Each per-field update rebuilt the derived meta of every field, so a failed submit with 4,000 field errors took about 15 seconds. The resulting state and store notifications are unchanged.
