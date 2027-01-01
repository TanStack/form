---
id: PreactFormGroupFieldComponent
title: PreactFormGroupFieldComponent
---

Defined in: [packages/preact-form/src/PreactForm/Components.public.ts:221](https://github.com/TanStack/form/blob/main/packages/preact-form/src/PreactForm/Components.public.ts#L221)

## Type Parameters

### TGroupValue

`TGroupValue`

### TInheritedFieldError

`TInheritedFieldError`

### TForm

`TForm`

### TFieldComponents

`TFieldComponents` *extends* `Record`\<`string`, `FunctionComponent`\<`any`\>\>

```ts
PreactFormGroupFieldComponent<TFieldName, TFieldValidators>(props): ComponentChildren;
```

Defined in: [packages/preact-form/src/PreactForm/Components.public.ts:227](https://github.com/TanStack/form/blob/main/packages/preact-form/src/PreactForm/Components.public.ts#L227)

## Type Parameters

### TFieldName

`TFieldName` *extends* `string`

### TFieldValidators

`TFieldValidators` *extends* `FieldValidators`\<`TGroupValue`, `DeepValue`\<`TGroupValue`, `TFieldName`\>, `FormDataOf`\<`TForm`\>, `NoInfer`\<`SubmitMetaOf`\<`TForm`\>\>\>

## Parameters

### props

[`PreactFormFieldProps`](PreactFormFieldProps.md)\<`TGroupValue`, `TFieldName`, `DeepValue`\<`TGroupValue`, `TFieldName`\>, `TFieldValidators`, `TInheritedFieldError`, `FormDataOf`\<`TForm`\>, `FormErrorTypesOf`\<`TForm`\>, `TFieldComponents`, `SubmitMetaOf`\<`TForm`\>\>

## Returns

`ComponentChildren`
