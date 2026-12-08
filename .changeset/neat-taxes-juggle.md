---
'@tanstack/angular-form': patch
'@tanstack/form-core': patch
'@tanstack/lit-form': patch
'@tanstack/preact-form': patch
'@tanstack/react-form': patch
'@tanstack/solid-form': patch
'@tanstack/svelte-form': patch
'@tanstack/vue-form': patch
---

BREAKING: Helper types have been renamed to be more consistent

Each adapter now uses the naming of `AdapterForm` and `AdapterFormField`. For React, that would be `ReactForm` and `ReactFormField`

Examples for React:

| Type before         | After               |
| ------------------- | ------------------- |
| `AnyFormApi`        | `ReactForm`         |
| `ReactFormType<T>`  | `ReactForm<T>`      |
| `AnyFieldApi`       | `ReactFormField`    |
| `FieldWithValue<T>` | `ReactFormField<T>` |
