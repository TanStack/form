---
id: AppFormHookResult
title: AppFormHookResult
---

Defined in: [packages/vue-form/src/AppForm/createFormHookTypes.public.ts:90](https://github.com/TanStack/form/blob/main/packages/vue-form/src/AppForm/createFormHookTypes.public.ts#L90)

## Type Parameters

### TComponents

`TComponents` *extends* [`AnyVueFormComponentMap`](../type-aliases/AnyVueFormComponentMap.md)

## Properties

### appFormOptions

```ts
appFormOptions: FormOptionsApi<TComponents>;
```

Defined in: [packages/vue-form/src/AppForm/createFormHookTypes.public.ts:91](https://github.com/TanStack/form/blob/main/packages/vue-form/src/AppForm/createFormHookTypes.public.ts#L91)

***

### defineAppFieldGroup

```ts
defineAppFieldGroup: DefineFieldGroupFn<TComponents["fieldComponents"]>;
```

Defined in: [packages/vue-form/src/AppForm/createFormHookTypes.public.ts:92](https://github.com/TanStack/form/blob/main/packages/vue-form/src/AppForm/createFormHookTypes.public.ts#L92)

***

### useAppForm

```ts
useAppForm: UseAppFormHook<TComponents>;
```

Defined in: [packages/vue-form/src/AppForm/createFormHookTypes.public.ts:93](https://github.com/TanStack/form/blob/main/packages/vue-form/src/AppForm/createFormHookTypes.public.ts#L93)

***

### useFormContext

```ts
useFormContext: () => VueAppFormApi<FormApi<any, any, any>, TComponents>;
```

Defined in: [packages/vue-form/src/AppForm/createFormHookTypes.public.ts:94](https://github.com/TanStack/form/blob/main/packages/vue-form/src/AppForm/createFormHookTypes.public.ts#L94)

#### Returns

[`VueAppFormApi`](../type-aliases/VueAppFormApi.md)\<`FormApi`\<`any`, `any`, `any`\>, `TComponents`\>
