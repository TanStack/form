---
id: FormField
title: FormField
---

```ts
type FormField<TRead, TWrite> = FieldValueApi<TRead, TWrite, any, BaseFormApi> & FormFieldArrayMethods<TRead, TWrite>;
```

Defined in: [FieldApi/FieldApi.public.ts:565](https://github.com/TanStack/form/blob/main/packages/form-core/src/FieldApi/FieldApi.public.ts#L565)

A type helper for reading and changing a field's value.

With one type argument, you read and write the same type. For example,
`FormField<string>` lets you read a string and write any string.

A field must accept every value you can write. If you only write some
of the values you can read, specify a narrower write type to accept
more fields.

## Type Parameters

### TRead

`TRead`

The type of `field.value` when read.

### TWrite

`TWrite` *extends* `TRead` = `TRead`

The type of value you can write. Defaults to `TRead`.

## Remarks

**Important:** Array methods are available when the write type includes
an array, even if the current value is a string. If the value might not
be an array, as with `FormField<string | string[]>`, check
`Array.isArray(field.value)` before calling these methods.

## Example

```ts
// Trim strings and replace null with an empty string.
function trimName(field: FormField<string | null, string>) {
  field.handleChange((previous) => previous?.trim() ?? '')
}

// Both fields work because trimName only writes strings.
declare const nameField: FormField<string>
declare const nicknameField: FormField<string | null>

trimName(nameField)
trimName(nicknameField)
```
