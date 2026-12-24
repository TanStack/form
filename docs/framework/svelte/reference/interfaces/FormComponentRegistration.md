---
id: FormComponentRegistration
title: FormComponentRegistration
---

Defined in: [packages/svelte-form/src/AppForm/helpers/formComponent.public.ts:121](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/AppForm/helpers/formComponent.public.ts#L121)

A Svelte component that gets its form from context. When you render it,
pass only the remaining props.

## Remarks

**Important:** Render the component through the form API, such as
`<form.Reset />`, or inside a registered form component. Rendering it
outside that context throws.

## Extends

- `Component`\<`OmitProps`\<`ComponentProps`\<`TComponent`\>, `TPropKey`\>, `ComponentExports`\<`TComponent`\>\>.`FormComponentBrand`\<`NonNullable`\<`ComponentProps`\<`TComponent`\>\[`TPropKey`\]\>\>

## Type Parameters

### TComponent

`TComponent` *extends* `Component`\<`any`\>

Library-managed. Do not specify explicitly.

### TPropKey

`TPropKey` *extends* `StringProps`\<`TComponent`\>

Library-managed. Do not specify explicitly.

```ts
FormComponentRegistration(
   this, 
   internals, 
props): object & ComponentExports<TComponent>;
```

Defined in: [packages/svelte-form/src/AppForm/helpers/formComponent.public.ts:121](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/AppForm/helpers/formComponent.public.ts#L121)

## Parameters

### this

`void`

### internals

`Brand`

### props

`OmitProps`

The props passed to the component.

## Returns

## Properties

### \[formComponentSymbol\]

```ts
readonly [formComponentSymbol]: NonNullable;
```

Defined in: [packages/svelte-form/src/AppForm/helpers/formComponent.public.ts:16](https://github.com/TanStack/form/blob/main/packages/svelte-form/src/AppForm/helpers/formComponent.public.ts#L16)

#### Inherited from

```ts
FormComponentBrand.[formComponentSymbol]
```

***

### element?

```ts
optional element?: {
(): HTMLElement;
  prototype: HTMLElement;
};
```

Defined in: node\_modules/.pnpm/svelte@5.56.8\_@typescript-eslint+types@8.66.0/node\_modules/svelte/types/index.d.ts:169

The custom element version of the component. Only present if compiled with the `customElement` compiler option

#### Returns

`HTMLElement`

#### prototype

```ts
prototype: HTMLElement;
```

#### Inherited from

```ts
Component.element
```

***

### z\_$$bindings?

```ts
optional z_$$bindings?: string;
```

Defined in: node\_modules/.pnpm/svelte@5.56.8\_@typescript-eslint+types@8.66.0/node\_modules/svelte/types/index.d.ts:171

Does not exist at runtime, for typing capabilities only. DO NOT USE

#### Inherited from

```ts
Component.z_$$bindings
```
