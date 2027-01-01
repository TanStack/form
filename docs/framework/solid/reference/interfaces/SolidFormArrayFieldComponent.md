---
id: SolidFormArrayFieldComponent
title: SolidFormArrayFieldComponent
---

Defined in: [packages/solid-form/src/Components.public.ts:180](https://github.com/TanStack/form/blob/main/packages/solid-form/src/Components.public.ts#L180)

## Type Parameters

### TForm

`TForm`

### TFieldComponents

`TFieldComponents` *extends* `Record`\<`string`, `Component`\<`any`\>\>

```ts
SolidFormArrayFieldComponent<TFieldName, TFieldValidators>(props): Element;
```

Defined in: [packages/solid-form/src/Components.public.ts:184](https://github.com/TanStack/form/blob/main/packages/solid-form/src/Components.public.ts#L184)

## Type Parameters

### TFieldName

`TFieldName` *extends* `never`

### TFieldValidators

`TFieldValidators` *extends* `FieldValidators`\<`FormDataOf`\<`TForm`\>, `DeepValue`\<`FormDataOf`\<`TForm`\>, `TFieldName`\>, `FormDataOf`\<`TForm`\>, `NoInfer`\<`SubmitMetaOf`\<`TForm`\>\>\>

## Parameters

### props

[`SolidFormFieldProps`](SolidFormFieldProps.md)\<`FormDataOf`\<`TForm`\>, `TFieldName`, `DeepValue`\<`FormDataOf`\<`TForm`\>, `TFieldName`\>, `TFieldValidators`, `ExtractSubfieldError`\<`FormErrorTypesOf`\<`TForm`\>\>, `FormDataOf`\<`TForm`\>, `FormErrorTypesOf`\<`TForm`\>, `TFieldComponents`, `SubmitMetaOf`\<`TForm`\>\>

## Returns

`Element`
