---
'@tanstack/form-core': patch
---

Apply the field errors returned by an async form-level validator in one store update, as for sync validators. Applying them one field at a time took quadratic time in the number of errors. Store subscribers now get one notification for all of the field errors instead of one per field, so they no longer see states where only some of the errors are applied.
