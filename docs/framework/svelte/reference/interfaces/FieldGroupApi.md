---
id: FieldGroupApi
title: FieldGroupApi
---

Defined in: [packages/svelte-form/src/FieldGroup/FieldGroupApi.public.ts:80](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/FieldGroup/FieldGroupApi.public.ts#L80)

## Extends

- `FormApiFieldMethods`\<`TFieldData`\>.`FormApiArrayMethods`\<`TFieldData`\>.`SvelteFieldComponentsType`\<`TFieldComponents`\>

## Type Parameters

### TFieldData

`TFieldData`

### TFieldComponents

`TFieldComponents` *extends* [`SvelteComponentTree`](../type-aliases/SvelteComponentTree.md) = `Record`\<`never`, `never`\>

## Properties

### \[fieldComponentsSymbol\]?

```ts
readonly optional [fieldComponentsSymbol]?: TFieldComponents;
```

Defined in: [packages/svelte-form/src/fieldComponentsType.lib.ts:9](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/fieldComponentsType.lib.ts#L9)

#### Inherited from

```ts
SvelteFieldComponentsType.[fieldComponentsSymbol]
```

***

### ArrayField

```ts
ArrayField: FieldGroupArrayFieldComponent<TFieldData, TFieldComponents>;
```

Defined in: [packages/svelte-form/src/FieldGroup/FieldGroupApi.public.ts:101](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/FieldGroup/FieldGroupApi.public.ts#L101)

***

### Field

```ts
Field: FieldGroupFieldComponent<TFieldData, TFieldComponents>;
```

Defined in: [packages/svelte-form/src/FieldGroup/FieldGroupApi.public.ts:100](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/FieldGroup/FieldGroupApi.public.ts#L100)

***

### state

```ts
readonly state: FieldGroupFormState;
```

Defined in: [packages/svelte-form/src/FieldGroup/FieldGroupApi.public.ts:99](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/FieldGroup/FieldGroupApi.public.ts#L99)

The state of the form the field group is in, reactive per key like
`form.state`. A field group fits several forms, so its `values` are
`unknown`: read the group's own with `value`.

***

### store

```ts
store: ReadonlyAtom<TFieldData>;
```

Defined in: [packages/svelte-form/src/FieldGroup/FieldGroupApi.public.ts:88](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/FieldGroup/FieldGroupApi.public.ts#L88)

***

### value

```ts
readonly value: TFieldData;
```

Defined in: [packages/svelte-form/src/FieldGroup/FieldGroupApi.public.ts:93](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/FieldGroup/FieldGroupApi.public.ts#L93)

The values of the field group, reactive per key like `form.state`:
`{fields.value.start}`.
