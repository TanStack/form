---
id: PreactFormFieldComponent
title: PreactFormFieldComponent
---

```ts
type PreactFormFieldComponent<TForm, TFieldComponents> = <TFieldName, TFieldValidators>(props) => ComponentChildren;
```

Defined in: [packages/preact-form/src/PreactForm/Components.public.ts:153](https://github.com/TanStack/form/blob/main/packages/preact-form/src/PreactForm/Components.public.ts#L153)

## Type Parameters

### TForm

`TForm`

### TFieldComponents

`TFieldComponents` *extends* `Record`\<`string`, `FunctionComponent`\<`any`\>\>

## Type Parameters

### TFieldName

`TFieldName` *extends* `string`

### TFieldValidators

`TFieldValidators` *extends* `FieldValidators`\<`FormDataOf`\<`TForm`\>, `DeepValue`\<`FormDataOf`\<`TForm`\>, `TFieldName`\>, `FormDataOf`\<`TForm`\>, `NoInfer`\<`SubmitMetaOf`\<`TForm`\>\>\>

## Parameters

### props

[`PreactFormFieldProps`](../interfaces/PreactFormFieldProps.md)\<`FormDataOf`\<`TForm`\>, `TFieldName`, `DeepValue`\<`FormDataOf`\<`TForm`\>, `TFieldName`\>, `TFieldValidators`, `ExtractSubfieldError`\<`FormErrorTypesOf`\<`TForm`\>\>, `FormDataOf`\<`TForm`\>, `FormErrorTypesOf`\<`TForm`\>, `TFieldComponents`, `SubmitMetaOf`\<`TForm`\>\>

## Returns

`ComponentChildren`
