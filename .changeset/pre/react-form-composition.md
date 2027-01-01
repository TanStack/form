---
'@tanstack/form-core': minor
'@tanstack/react-form': minor
---

Overhauled React form composition:

**BREAKING**: `fieldComponent.strict` / `fieldComponent.loose` no longer exist. There's only `fieldComponent.create`

Refactor: Editable and read-only field props with `FormField` and `ReadonlyFormField` determine whether field component is loose or strict
Feat: Generic field components with `fieldComponent.generic`
Feat: Nested form and field component namespaces with `formHook.namespace`
Perf: Fewer TypeScript type instantiations for `DeepKeys` for big forms
