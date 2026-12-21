---
'@tanstack/form-core': patch
---

fix(form-core): make `deleteBy` a noop for missing paths and paths through primitive values instead of adding `undefined` keys or corrupting the primitive into an object
