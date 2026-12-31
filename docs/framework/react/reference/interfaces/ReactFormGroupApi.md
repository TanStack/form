---
id: ReactFormGroupApi
title: ReactFormGroupApi
---

Defined in: [packages/react-form/src/ReactForm/Components.public.ts:365](https://github.com/TanStack/form/blob/main/packages/react-form/src/ReactForm/Components.public.ts#L365)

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

Defined in: [packages/react-form/src/ReactForm/Components.public.ts:378](https://github.com/TanStack/form/blob/main/packages/react-form/src/ReactForm/Components.public.ts#L378)

***

### Field

```ts
Field: ReactFormGroupFieldComponent<TGroupValue, 
  | ExtractSubfieldError<TGroupError>
| ExtractSubfieldError<FormErrorTypesOf<TForm>>, TForm, TFieldComponents>;
```

Defined in: [packages/react-form/src/ReactForm/Components.public.ts:371](https://github.com/TanStack/form/blob/main/packages/react-form/src/ReactForm/Components.public.ts#L371)

***

### Subscribe

```ts
Subscribe: ReactFormGroupSubscribeComponent<TGroupValue, TGroupError>;
```

Defined in: [packages/react-form/src/ReactForm/Components.public.ts:385](https://github.com/TanStack/form/blob/main/packages/react-form/src/ReactForm/Components.public.ts#L385)
