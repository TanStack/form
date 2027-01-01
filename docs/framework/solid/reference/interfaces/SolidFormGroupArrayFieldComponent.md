---
id: SolidFormGroupArrayFieldComponent
title: SolidFormGroupArrayFieldComponent
---

Defined in: [packages/solid-form/src/Components.public.ts:255](https://github.com/TanStack/form/blob/main/packages/solid-form/src/Components.public.ts#L255)

## Type Parameters

### TGroupValue

`TGroupValue`

### TInheritedFieldError

`TInheritedFieldError`

### TForm

`TForm`

### TFieldComponents

`TFieldComponents` *extends* `Record`\<`string`, `Component`\<`any`\>\>

```ts
SolidFormGroupArrayFieldComponent<TFieldName, TFieldValidators>(props): Element;
```

Defined in: [packages/solid-form/src/Components.public.ts:261](https://github.com/TanStack/form/blob/main/packages/solid-form/src/Components.public.ts#L261)

## Type Parameters

### TFieldName

`TFieldName` *extends* `never`

### TFieldValidators

`TFieldValidators` *extends* `FieldValidators`\<`TGroupValue`, `DeepValue`\<`TGroupValue`, `TFieldName`\>, `FormDataOf`\<`TForm`\>, `NoInfer`\<`SubmitMetaOf`\<`TForm`\>\>\>

## Parameters

### props

[`SolidFormFieldProps`](SolidFormFieldProps.md)\<`TGroupValue`, `TFieldName`, `DeepValue`\<`TGroupValue`, `TFieldName`\>, `TFieldValidators`, `TInheritedFieldError`, `FormDataOf`\<`TForm`\>, `FormErrorTypesOf`\<`TForm`\>, `TFieldComponents`, `SubmitMetaOf`\<`TForm`\>\>

## Returns

`Element`
