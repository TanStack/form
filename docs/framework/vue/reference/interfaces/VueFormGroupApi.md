---
id: VueFormGroupApi
title: VueFormGroupApi
---

Defined in: [packages/vue-form/src/VueForm/Components.public.ts:364](https://github.com/TanStack/form/blob/main/packages/vue-form/src/VueForm/Components.public.ts#L364)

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

`TFieldComponents` *extends* `Record`\<`string`, `Component`\>

## Properties

### ArrayField

```ts
ArrayField: VueFormGroupArrayFieldComponent<TGroupValue, 
  | ExtractSubfieldError<TGroupError>
| ExtractSubfieldError<FormErrorTypesOf<TForm>>, TForm, TFieldComponents>;
```

Defined in: [packages/vue-form/src/VueForm/Components.public.ts:377](https://github.com/TanStack/form/blob/main/packages/vue-form/src/VueForm/Components.public.ts#L377)

***

### Field

```ts
Field: VueFormGroupFieldComponent<TGroupValue, 
  | ExtractSubfieldError<TGroupError>
| ExtractSubfieldError<FormErrorTypesOf<TForm>>, TForm, TFieldComponents>;
```

Defined in: [packages/vue-form/src/VueForm/Components.public.ts:370](https://github.com/TanStack/form/blob/main/packages/vue-form/src/VueForm/Components.public.ts#L370)

***

### Subscribe

```ts
Subscribe: VueFormGroupSubscribeComponent<TGroupValue, TGroupError>;
```

Defined in: [packages/vue-form/src/VueForm/Components.public.ts:384](https://github.com/TanStack/form/blob/main/packages/vue-form/src/VueForm/Components.public.ts#L384)
