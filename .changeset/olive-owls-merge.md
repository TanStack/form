---
'@tanstack/form-core': patch
---

fix(form-core): replace non-plain objects (Date, Map, Set, RegExp, ...) in mergeForm instead of merging into them and keeping the stale target value
