---
id: createServerSubmit
title: createServerSubmit
---

```ts
const createServerSubmit: CreateServerSubmit;
```

Defined in: [FormApi/formServerState.public.ts:341](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/formServerState.public.ts#L341)

Creates a handler that validates and submits typed form values on the server.

Only form validators with an enabled `server` trigger run. They validate
the submitted values only. If validation succeeds, the handler calls
`onSubmit` with the submission context followed by any extra arguments.

## Returns

An async handler that returns the submission result, including
any values to restore after a native submission.
