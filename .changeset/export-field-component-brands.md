---
'@tanstack/react-form': patch
---

Export `ExactFieldBrand` and `AcceptsFieldBrand` so declaration emit for exported field components does not reference the internal `fieldComponent.lib` module.
