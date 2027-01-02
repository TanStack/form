---
id: ServerSubmitOptions
title: ServerSubmitOptions
---

Defined in: [FormApi/formServerState.public.ts:223](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/formServerState.public.ts#L223)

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

Defined in: [FormApi/formServerState.public.ts:228](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/formServerState.public.ts#L228)

Omit this property. The form API cannot be sent to the server.

***

### native?

```ts
optional native?: boolean;
```

Defined in: [FormApi/formServerState.public.ts:238](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/formServerState.public.ts#L238)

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

Defined in: [FormApi/formServerState.public.ts:225](https://github.com/TanStack/form/blob/main/packages/form-core/src/FormApi/formServerState.public.ts#L225)

The form values to validate and submit.
