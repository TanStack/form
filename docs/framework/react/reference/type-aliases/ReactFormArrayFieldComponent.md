---
id: ReactFormArrayFieldComponent
title: ReactFormArrayFieldComponent
---

```ts
type ReactFormArrayFieldComponent<TForm, TFieldComponents> = <TFieldName, TFieldValidators>(props) => ReactNode;
```

Defined in: [packages/react-form/src/ReactForm/Components.public.ts:216](https://github.com/TanStack/form/blob/main/packages/react-form/src/ReactForm/Components.public.ts#L216)

## Type Parameters

### TForm

`TForm`

### TFieldComponents

`TFieldComponents` *extends* [`ReactComponentTree`](ReactComponentTree.md)

## Type Parameters

### TFieldName

`TFieldName` *extends* `never`

### TFieldValidators

`TFieldValidators` *extends* `FieldValidators`\<`FormDataOf`\<`TForm`\>, `DeepValue`\<`FormDataOf`\<`TForm`\>, `TFieldName`\>, `FormDataOf`\<`TForm`\>, `NoInfer`\<`SubmitMetaOf`\<`TForm`\>\>\>

## Parameters

### props

[`ReactFormArrayFieldProps`](../interfaces/ReactFormArrayFieldProps.md)\<`FormDataOf`\<`TForm`\>, `TFieldName`, `DeepValue`\<`FormDataOf`\<`TForm`\>, `TFieldName`\>, `TFieldValidators`, `ExtractSubfieldError`\<`FormErrorTypesOf`\<`TForm`\>\>, `FormDataOf`\<`TForm`\>, `FormErrorTypesOf`\<`TForm`\>, `TFieldComponents`, `SubmitMetaOf`\<`TForm`\>\>

## Returns

`ReactNode`
