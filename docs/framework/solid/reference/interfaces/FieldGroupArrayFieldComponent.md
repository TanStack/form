---
id: FieldGroupArrayFieldComponent
title: FieldGroupArrayFieldComponent
---

Defined in: [packages/solid-form/src/FieldGroup/FieldGroupApi.public.ts:43](https://github.com/TanStack/form/blob/main/packages/solid-form/src/FieldGroup/FieldGroupApi.public.ts#L43)

## Type Parameters

### TFieldData

`TFieldData`

### TFieldComponents

`TFieldComponents` *extends* `Record`\<`string`, `Component`\<`any`\>\>

```ts
FieldGroupArrayFieldComponent<TFieldName>(props): Element;
```

Defined in: [packages/solid-form/src/FieldGroup/FieldGroupApi.public.ts:47](https://github.com/TanStack/form/blob/main/packages/solid-form/src/FieldGroup/FieldGroupApi.public.ts#L47)

## Type Parameters

### TFieldName

`TFieldName` *extends* `never`

## Parameters

### props

[`SolidFormFieldProps`](SolidFormFieldProps.md)\<`TFieldData`, `TFieldName`, `DeepValue`\<`TFieldData`, `TFieldName`\>, `FieldValidators`\<`TFieldData`, `DeepValue`\<`TFieldData`, `TFieldName`\>, `unknown`, `any`\>, `ValidationIssue`, `unknown`, `ScopedErrorTypes`\<`ValidationIssue`, `ValidationIssue`\>, `TFieldComponents`, `any`\>

## Returns

`Element`
