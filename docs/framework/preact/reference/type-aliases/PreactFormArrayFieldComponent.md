---
id: PreactFormArrayFieldComponent
title: PreactFormArrayFieldComponent
---

```ts
type PreactFormArrayFieldComponent<TForm, TFieldComponents> = <TFieldName, TFieldValidators>(props) => ComponentChildren;
```

Defined in: [packages/preact-form/src/PreactForm/Components.public.ts:180](https://github.com/TanStack/form/blob/main/packages/preact-form/src/PreactForm/Components.public.ts#L180)

## Type Parameters

### TForm

`TForm`

### TFieldComponents

`TFieldComponents` *extends* `Record`\<`string`, `FunctionComponent`\<`any`\>\>

## Type Parameters

### TFieldName

`TFieldName` *extends* `never`

### TFieldValidators

`TFieldValidators` *extends* `FieldValidators`\<`FormDataOf`\<`TForm`\>, `DeepValue`\<`FormDataOf`\<`TForm`\>, `TFieldName`\>, `FormDataOf`\<`TForm`\>, `NoInfer`\<`SubmitMetaOf`\<`TForm`\>\>\>

## Parameters

### props

[`PreactFormFieldProps`](../interfaces/PreactFormFieldProps.md)\<`FormDataOf`\<`TForm`\>, `TFieldName`, `DeepValue`\<`FormDataOf`\<`TForm`\>, `TFieldName`\>, `TFieldValidators`, `ExtractSubfieldError`\<`FormErrorTypesOf`\<`TForm`\>\>, `FormDataOf`\<`TForm`\>, `FormErrorTypesOf`\<`TForm`\>, `TFieldComponents`, `SubmitMetaOf`\<`TForm`\>\>

## Returns

`ComponentChildren`
