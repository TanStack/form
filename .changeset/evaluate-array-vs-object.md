---
'@tanstack/form-core': patch
---

Fix `evaluate` reporting an array and a plain object as equal when they have the same own enumerable keys (for example `[]` and `{}`, or `['a']` and `{ 0: 'a' }`), which could mark a field as still holding its default value after its value changed shape.
