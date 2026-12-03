---
id: TanStackFormDefaultOptions
title: TanStackFormDefaultOptions
---

Defined in: [defaultOptions.public.ts:175](https://github.com/TanStack/form/blob/main/packages/form-core/src/defaultOptions.public.ts#L175)

Collects reusable behavior for a form, its rendered fields, and its form groups.

Each API resolves its local options against the corresponding entry.
Defaults do not affect form, field, or group value inference.

## Example

```ts
defaultOptions: {
  forms: {
    errorVisibility: ({ fieldState }) => fieldState.meta.isBlurred,
  },
  fields: {
    listeners: {
      value: [
        {
          triggers: ['blur'],
          run: ({ fieldApi }) => reportFieldBlur(fieldApi.name),
        },
      ],
      behaviour: 'defaultFirst',
    },
  },
  formGroups: {
    onSubmitInvalid: {
      value: ({ groupApi }) => reportInvalidGroup(groupApi.name),
      behaviour: 'localFirst',
    },
  },
}
```

## Properties

### fields?

```ts
optional fields?: ComposeOptions<Pick<FieldApiOptions<unknown, string, unknown, FieldValidators<unknown, string, unknown>, never, unknown, ScopedErrorTypes<ValidationIssue, ValidationIssue>>, "listeners" | "errorVisibility">, "listeners">;
```

Defined in: [defaultOptions.public.ts:196](https://github.com/TanStack/form/blob/main/packages/form-core/src/defaultOptions.public.ts#L196)

Define reusable field options.

- Supports `errorVisibility` and `listeners`.
- The `listeners` array accepts a [DefaultOptionConfig](DefaultOptionConfig.md) wrapper to
  combine default and local values.

Form and field values passed to these functions are typed as `unknown`.
Put behavior that needs specific value types in the local field options.

***

### formGroups?

```ts
optional formGroups?: ComposeOptions<Pick<FormGroupOptions<unknown, string, unknown, FormGroupValidators<unknown>, ScopedErrorTypes<ValidationIssue, ValidationIssue>, void>, "onSubmitInvalid">, "onSubmitInvalid">;
```

Defined in: [defaultOptions.public.ts:207](https://github.com/TanStack/form/blob/main/packages/form-core/src/defaultOptions.public.ts#L207)

Define reusable form group options.

Only `onSubmitInvalid` is supported. A local function replaces a bare default
function. Use a [DefaultOptionConfig](DefaultOptionConfig.md) wrapper to call both functions
in the selected order.

Form and group values passed to these functions are typed as `unknown`.
Put behavior that needs specific value types in the local form-group options.

***

### forms?

```ts
optional forms?: ComposeOptions<Pick<FormOptions<unknown, [], unknown, void, unknown>, "listeners" | "onSubmitInvalid" | "errorVisibility">, "listeners" | "onSubmitInvalid">;
```

Defined in: [defaultOptions.public.ts:185](https://github.com/TanStack/form/blob/main/packages/form-core/src/defaultOptions.public.ts#L185)

Define reusable form options.
- Supports `errorVisibility`, `listeners`, and `onSubmitInvalid`.
- The `listeners` array and `onSubmitInvalid` function accept a
  [DefaultOptionConfig](DefaultOptionConfig.md) wrapper to combine default and local values.

Form values passed to these functions are typed as `unknown`. Put behavior
that needs specific form value types in the local form options.
