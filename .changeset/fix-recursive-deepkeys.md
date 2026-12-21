---
'@tanstack/form-core': patch
---

Prevent infinite recursion (`TS2589`) in `DeepKeys` and `DeepKeysAndValues` for recursive schemas and types by terminating repeated ancestor cycles and bounding recursion depth.
