---
id: FieldGroupApi
title: FieldGroupApi
---

Defined in: [packages/svelte-form/src/FieldGroup/FieldGroupApi.public.ts:87](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/FieldGroup/FieldGroupApi.public.ts#L87)

## Extends

- `FormApiFieldMethods`\<`TFieldData`\>.`FormApiArrayMethods`\<`TFieldData`\>.`SvelteFieldComponentsType`\<`TFieldComponents`\>

## Type Parameters

### TFieldData

`TFieldData`

### TFieldComponents

`TFieldComponents` *extends* `Record`\<`string`, `Component`\<`any`\>\> = `Record`\<`never`, `never`\>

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

Defined in: [packages/svelte-form/src/FieldGroup/FieldGroupApi.public.ts:100](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/FieldGroup/FieldGroupApi.public.ts#L100)

***

### atom

```ts
atom: ReadonlyAtom<TFieldData>;
```

Defined in: [packages/svelte-form/src/FieldGroup/FieldGroupApi.public.ts:98](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/FieldGroup/FieldGroupApi.public.ts#L98)

***

### Field

```ts
Field: FieldGroupFieldComponent<TFieldData, TFieldComponents>;
```

Defined in: [packages/svelte-form/src/FieldGroup/FieldGroupApi.public.ts:99](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/FieldGroup/FieldGroupApi.public.ts#L99)

***

### Subscribe

```ts
Subscribe: FieldGroupSubscribeComponent;
```

Defined in: [packages/svelte-form/src/FieldGroup/FieldGroupApi.public.ts:101](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/FieldGroup/FieldGroupApi.public.ts#L101)
