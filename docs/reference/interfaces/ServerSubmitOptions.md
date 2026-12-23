---
id: ServerSubmitOptions
title: ServerSubmitOptions
---

Defined in: [FormApi/formServerState.public.ts:219](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/formServerState.public.ts#L219)

Options for a single call to the handler returned by [createServerSubmit](../variables/createServerSubmit.md).

## Type Parameters

### TValues

`TValues`

Library-managed. Do not specify explicitly.

## Properties

### formApi?

```ts
optional formApi?: "FormApi is not serializable";
```

Defined in: [FormApi/formServerState.public.ts:224](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/formServerState.public.ts#L224)

Omit this property. The form API cannot be sent to the server.

***

### native?

```ts
optional native?: boolean;
```

Defined in: [FormApi/formServerState.public.ts:234](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/formServerState.public.ts#L234)

Whether this is a native form submission that reloads the page.

#### Remarks

**Important:** With `native: true`, the result includes all submitted
values by default. Use `getValuesToRestore` to exclude sensitive values.

#### Default

```ts
false
```

***

### value

```ts
value: TValues;
```

Defined in: [FormApi/formServerState.public.ts:221](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/formServerState.public.ts#L221)

The form values to validate and submit.
