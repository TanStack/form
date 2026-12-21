---
'@tanstack/form-core': patch
---

fix(form-core): clear form-level onSubmit errors on ancestor fields when a sub-field changes, so a server error mapped to a parent field no longer blocks later submits after its rows are edited
