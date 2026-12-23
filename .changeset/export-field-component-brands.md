---
'@tanstack/react-form': patch
---

Re-export `AcceptsFieldBrand` and `ExactFieldBrand` so `fieldComponent.strict()` and `fieldComponent.loose()` return types can be emitted in `.d.ts` files without TS2742.
