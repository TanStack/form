---
id: ReactFormGroupApi
title: ReactFormGroupApi
---

Defined in: [packages/react-form/src/ReactForm/Components.public.ts:317](https://github.com/TanStack/form/blob/main/packages/react-form/src/ReactForm/Components.public.ts#L317)

## Extends

- `FormGroupApi`\<`TGroupValue`, `TGroupError`, `TForm`\>

## Type Parameters

### TGroupValue

`TGroupValue`

### TGroupError

`TGroupError` *extends* `ScopedErrorTypes`

### TForm

`TForm`

### TFieldComponents

`TFieldComponents` *extends* [`ReactComponentTree`](../type-aliases/ReactComponentTree.md)

## Properties

### ArrayField

```ts
ArrayField: ReactFormGroupArrayFieldComponent<TGroupValue, 
  | ExtractSubfieldError<TGroupError>
| ExtractSubfieldError<FormErrorTypesOf<TForm>>, TForm, TFieldComponents>;
```

Defined in: [packages/react-form/src/ReactForm/Components.public.ts:330](https://github.com/TanStack/form/blob/main/packages/react-form/src/ReactForm/Components.public.ts#L330)

***

### Field

```ts
Field: ReactFormGroupFieldComponent<TGroupValue, 
  | ExtractSubfieldError<TGroupError>
| ExtractSubfieldError<FormErrorTypesOf<TForm>>, TForm, TFieldComponents>;
```

Defined in: [packages/react-form/src/ReactForm/Components.public.ts:323](https://github.com/TanStack/form/blob/main/packages/react-form/src/ReactForm/Components.public.ts#L323)

***

### Subscribe

```ts
Subscribe: ReactFormGroupSubscribeComponent<TGroupValue, TGroupError>;
```

Defined in: [packages/react-form/src/ReactForm/Components.public.ts:337](https://github.com/TanStack/form/blob/main/packages/react-form/src/ReactForm/Components.public.ts#L337)
