---
id: SolidFormGroupApi
title: SolidFormGroupApi
---

Defined in: [packages/solid-form/src/Components.public.ts:284](https://github.com/TanStack/form/blob/main/packages/solid-form/src/Components.public.ts#L284)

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

`TFieldComponents` *extends* `Record`\<`string`, `Component`\<`any`\>\>

## Properties

### ArrayField

```ts
ArrayField: SolidFormGroupArrayFieldComponent<TGroupValue, 
  | ExtractSubfieldError<TGroupError>
| ExtractSubfieldError<FormErrorTypesOf<TForm>>, TForm, TFieldComponents>;
```

Defined in: [packages/solid-form/src/Components.public.ts:297](https://github.com/TanStack/form/blob/main/packages/solid-form/src/Components.public.ts#L297)

***

### Field

```ts
Field: SolidFormGroupFieldComponent<TGroupValue, 
  | ExtractSubfieldError<TGroupError>
| ExtractSubfieldError<FormErrorTypesOf<TForm>>, TForm, TFieldComponents>;
```

Defined in: [packages/solid-form/src/Components.public.ts:290](https://github.com/TanStack/form/blob/main/packages/solid-form/src/Components.public.ts#L290)

***

### Subscribe

```ts
Subscribe: SolidFormGroupSubscribeComponent<TGroupValue, TGroupError>;
```

Defined in: [packages/solid-form/src/Components.public.ts:304](https://github.com/TanStack/form/blob/main/packages/solid-form/src/Components.public.ts#L304)
