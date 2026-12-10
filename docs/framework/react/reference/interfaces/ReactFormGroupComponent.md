---
id: ReactFormGroupComponent
title: ReactFormGroupComponent
---

Defined in: [packages/react-form/src/ReactForm/Components.public.ts:374](https://github.com/TanStack/form/blob/main/packages/react-form/src/ReactForm/Components.public.ts#L374)

## Type Parameters

### TForm

`TForm`

### TFieldComponents

`TFieldComponents` *extends* [`ReactComponentTree`](../type-aliases/ReactComponentTree.md)

```ts
ReactFormGroupComponent<TGroupName, TGroupValue, TGroupValidators, TSubmitReturn>(props): ReactNode;
```

Defined in: [packages/react-form/src/ReactForm/Components.public.ts:378](https://github.com/TanStack/form/blob/main/packages/react-form/src/ReactForm/Components.public.ts#L378)

## Type Parameters

### TGroupName

`TGroupName` *extends* `string`

### TGroupValue

`TGroupValue` *extends* `unknown`

### TGroupValidators

`TGroupValidators` *extends* `FormGroupValidators`\<`TGroupValue`, `NoInfer`\<`SubmitMetaOf`\<`TForm`\>\>\>

### TSubmitReturn

`TSubmitReturn` = `void`

## Parameters

### props

[`ReactFormGroupProps`](ReactFormGroupProps.md)\<`FormDataOf`\<`TForm`\>, `TGroupName`, `TGroupValue`, `TGroupValidators`, `FormErrorTypesOf`\<`TForm`\>, `TFieldComponents`, `TSubmitReturn`, `SubmitMetaOf`\<`TForm`\>\>

## Returns

`ReactNode`
