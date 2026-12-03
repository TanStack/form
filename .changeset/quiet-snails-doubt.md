---
'@tanstack/form-core': minor
'@tanstack/preact-form': minor
'@tanstack/react-form': minor
'@tanstack/solid-form': minor
'@tanstack/svelte-form': minor
'@tanstack/vue-form': minor
---

BREAKING: default options defined in `createFormHook` changed shape

Each default option can now be configured to allow replacement or merging of local defaults.
Example:

```ts
// defaultFormOptions, defaultFormGroupOptions, defaultFieldOptions are now within `defaultOptions`:
defaultOptions: {
  forms: {
    // Direct assignment still works as usual
    errorVisibility: ({ fieldState }) => fieldState.meta.isBlurred,
  },
  fields: {
    // Determine what the merge behaviour should be
    // replaceDefault - Local option completely replaces default
    // defaultFirst - for functions, default option is called first. For arrays, default items come first.
    // localFirst - the inverse of defaultFirst.
    listeners: {
      value: [auditListener],
      behaviour: 'defaultFirst',
    },
  },
},
```
