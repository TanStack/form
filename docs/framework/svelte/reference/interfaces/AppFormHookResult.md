---
id: AppFormHookResult
title: AppFormHookResult
---

Defined in: [packages/svelte-form/src/AppForm/createFormHookTypes.public.ts:84](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/AppForm/createFormHookTypes.public.ts#L84)

## Type Parameters

### TComponents

`TComponents` *extends* [`AnySvelteFormComponentMap`](../type-aliases/AnySvelteFormComponentMap.md)

## Properties

### appFormOptions

```ts
appFormOptions: FormOptionsApi<TComponents>;
```

Defined in: [packages/svelte-form/src/AppForm/createFormHookTypes.public.ts:87](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/AppForm/createFormHookTypes.public.ts#L87)

***

### defineAppFieldGroup

```ts
defineAppFieldGroup: DefineFieldGroupFn<TComponents["fieldComponents"]>;
```

Defined in: [packages/svelte-form/src/AppForm/createFormHookTypes.public.ts:88](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/AppForm/createFormHookTypes.public.ts#L88)

***

### useAppForm

```ts
useAppForm: UseAppFormHook<TComponents>;
```

Defined in: [packages/svelte-form/src/AppForm/createFormHookTypes.public.ts:89](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/AppForm/createFormHookTypes.public.ts#L89)

***

### useFormContext

```ts
useFormContext: () => SvelteAppFormApi<any, any, TComponents>;
```

Defined in: [packages/svelte-form/src/AppForm/createFormHookTypes.public.ts:90](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/AppForm/createFormHookTypes.public.ts#L90)

#### Returns

[`SvelteAppFormApi`](../type-aliases/SvelteAppFormApi.md)\<`any`, `any`, `TComponents`\>
