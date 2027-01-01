---
id: ReactFormGroupComponent
title: ReactFormGroupComponent
---

Defined in: [packages/react-form/src/ReactForm/Components.public.ts:428](https://github.com/TanStack/form/blob/main/packages/react-form/src/ReactForm/Components.public.ts#L428)

## Type Parameters

### TForm

`TForm`

### TFieldComponents

`TFieldComponents` *extends* `FieldComponentTree`

```ts
ReactFormGroupComponent<TGroupName, TGroupValue, TGroupValidators, TSubmitReturn>(props): ReactNode;
```

Defined in: [packages/react-form/src/ReactForm/Components.public.ts:432](https://github.com/TanStack/form/blob/main/packages/react-form/src/ReactForm/Components.public.ts#L432)

## Type Parameters

### TGroupName

`TGroupName` *extends* `string`

### TGroupValue

`TGroupValue`

### TGroupValidators

`TGroupValidators` *extends* `FormGroupValidators`\<`TGroupValue`, `NoInfer`\<`SubmitMetaOf`\<`TForm`\>\>\>

### TSubmitReturn

`TSubmitReturn` = `void`

## Parameters

### props

[`ReactFormGroupProps`](ReactFormGroupProps.md)\<`FormDataOf`\<`TForm`\>, `TGroupName`, `TGroupValue`, `TGroupValidators`, `FormErrorTypesOf`\<`TForm`\>, `TFieldComponents`, `TSubmitReturn`, `SubmitMetaOf`\<`TForm`\>\>

## Returns

`ReactNode`
