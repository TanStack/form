---
id: SolidFormFieldComponent
title: SolidFormFieldComponent
---

Defined in: [packages/solid-form/src/Components.public.ts:155](https://github.com/TanStack/form/blob/main/packages/solid-form/src/Components.public.ts#L155)

## Type Parameters

### TForm

`TForm`

### TFieldComponents

`TFieldComponents` *extends* `Record`\<`string`, `Component`\<`any`\>\>

```ts
SolidFormFieldComponent<TFieldName, TFieldValidators>(props): Element;
```

Defined in: [packages/solid-form/src/Components.public.ts:159](https://github.com/TanStack/form/blob/main/packages/solid-form/src/Components.public.ts#L159)

## Type Parameters

### TFieldName

`TFieldName` *extends* `string`

### TFieldValidators

`TFieldValidators` *extends* `FieldValidators`\<`FormDataOf`\<`TForm`\>, `DeepValue`\<`FormDataOf`\<`TForm`\>, `TFieldName`\>, `FormDataOf`\<`TForm`\>, `NoInfer`\<`SubmitMetaOf`\<`TForm`\>\>\>

## Parameters

### props

[`SolidFormFieldProps`](SolidFormFieldProps.md)\<`FormDataOf`\<`TForm`\>, `TFieldName`, `DeepValue`\<`FormDataOf`\<`TForm`\>, `TFieldName`\>, `TFieldValidators`, `ExtractSubfieldError`\<`FormErrorTypesOf`\<`TForm`\>\>, `FormDataOf`\<`TForm`\>, `FormErrorTypesOf`\<`TForm`\>, `TFieldComponents`, `SubmitMetaOf`\<`TForm`\>\>

## Returns

`Element`
