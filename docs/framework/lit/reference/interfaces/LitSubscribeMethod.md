---
id: LitSubscribeMethod
title: LitSubscribeMethod
---

Defined in: [tanstack-form-controller.ts:166](https://github.com/TanStack/form/blob/main/packages/lit-form/src/tanstack-form-controller.ts#L166)

## Type Parameters

### TState

`TState`

## Methods

### subscribe()

```ts
subscribe<TSelected>(
   selector, 
   render, 
   when?): unknown;
```

Defined in: [tanstack-form-controller.ts:167](https://github.com/TanStack/form/blob/main/packages/lit-form/src/tanstack-form-controller.ts#L167)

#### Type Parameters

##### TSelected

`TSelected`

#### Parameters

##### selector

(`state`) => `TSelected`

##### render

`RenderCallback`\<`NoInfer`\<`TSelected`\>\>

##### when?

(`selected`) => `boolean`

#### Returns

`unknown`
