---
id: ReactFormGroupApi
title: ReactFormGroupApi
---

Defined in: [packages/react-form/src/ReactForm/Components.public.ts:371](https://github.com/TanStack/form/blob/main/packages/react-form/src/ReactForm/Components.public.ts#L371)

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

`TFieldComponents` *extends* `FieldComponentTree`

## Properties

### ArrayField

```ts
ArrayField: ReactFormGroupArrayFieldComponent<TGroupValue, 
  | ExtractSubfieldError<TGroupError>
| ExtractSubfieldError<FormErrorTypesOf<TForm>>, TForm, TFieldComponents>;
```

Defined in: [packages/react-form/src/ReactForm/Components.public.ts:384](https://github.com/TanStack/form/blob/main/packages/react-form/src/ReactForm/Components.public.ts#L384)

***

### Field

```ts
Field: ReactFormGroupFieldComponent<TGroupValue, 
  | ExtractSubfieldError<TGroupError>
| ExtractSubfieldError<FormErrorTypesOf<TForm>>, TForm, TFieldComponents>;
```

Defined in: [packages/react-form/src/ReactForm/Components.public.ts:377](https://github.com/TanStack/form/blob/main/packages/react-form/src/ReactForm/Components.public.ts#L377)

***

### Subscribe

```ts
Subscribe: ReactFormGroupSubscribeComponent<TGroupValue, TGroupError>;
```

Defined in: [packages/react-form/src/ReactForm/Components.public.ts:391](https://github.com/TanStack/form/blob/main/packages/react-form/src/ReactForm/Components.public.ts#L391)
