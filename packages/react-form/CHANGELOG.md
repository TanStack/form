# @tanstack/react-form

## 2.0.0-alpha.5

### Minor Changes

- [#2555](https://github.com/TanStack/form/pull/2555) [`f11becb`](https://github.com/TanStack/form/commit/f11becb95eca7671de273f377877a7c97dfb531b) - Feat: Allow per-form `fieldComponents` options

- [#2594](https://github.com/TanStack/form/pull/2594) [`c811fb1`](https://github.com/TanStack/form/commit/c811fb1010950a8460bbbedb6bd8067941827fa4) - Overhauled React form composition:

  **BREAKING**: `fieldComponent.strict` / `fieldComponent.loose` no longer exist. There's only `fieldComponent.create`

  Refactor: Editable and read-only field props with `FormField` and `ReadonlyFormField` determine whether field component is loose or strict
  Feat: Generic field components with `fieldComponent.generic`
  Feat: Nested form and field component namespaces with `formHook.namespace`
  Perf: Fewer TypeScript type instantiations for `DeepKeys` for big forms

- [#2563](https://github.com/TanStack/form/pull/2563) [`927b3b6`](https://github.com/TanStack/form/commit/927b3b6bec0d138c98ff79556b90e4a3a5cec907) - Feat: Add a `reset` helper to form and form group `onSubmit` callbacks. Works like the `reset` method, but keeps submission state like `isSubmitted` by default.

  BREAKING: `updateDefaultValues: false` was renamed to `keepDefaultValues: true`

### Patch Changes

- [#2596](https://github.com/TanStack/form/pull/2596) [`ddd7338`](https://github.com/TanStack/form/commit/ddd7338ace530ba828bdbd4f77e2b82fb55aa3ef) - **BREAKING**: <Adapter>FormField no longer exists. Use FormField<T> or ReadonlyFormField<T> instead.
  **BREAKING**: <Adapter>Form no longer exists. Use TanStackForm instead.

- [#2587](https://github.com/TanStack/form/pull/2587) [`6af0098`](https://github.com/TanStack/form/commit/6af0098f8153efdca0bcc23aef52520ae86e8005) - BREAKING: Reverted the v2 change of naming `store` as `atom`. Access the store like in v1 through `field.store`, `form.store` and `group.store`
- Updated dependencies [[`f11becb`](https://github.com/TanStack/form/commit/f11becb95eca7671de273f377877a7c97dfb531b), [`0dbbb6a`](https://github.com/TanStack/form/commit/0dbbb6a4485b57600e83fdbd3493cf0a96bb2f42), [`927b3b6`](https://github.com/TanStack/form/commit/927b3b6bec0d138c98ff79556b90e4a3a5cec907), [`c811fb1`](https://github.com/TanStack/form/commit/c811fb1010950a8460bbbedb6bd8067941827fa4), [`927b3b6`](https://github.com/TanStack/form/commit/927b3b6bec0d138c98ff79556b90e4a3a5cec907), [`ddd7338`](https://github.com/TanStack/form/commit/ddd7338ace530ba828bdbd4f77e2b82fb55aa3ef), [`6af0098`](https://github.com/TanStack/form/commit/6af0098f8153efdca0bcc23aef52520ae86e8005)]:
  - @tanstack/form-core@2.0.0-alpha.5

## 2.0.0-alpha.4

### Minor Changes

- [#2448](https://github.com/TanStack/form/pull/2448) [`8e09db8`](https://github.com/TanStack/form/commit/8e09db8da47f8cac860c4b74e64947c0cda5f41f) - BREAKING: Schemas no longer automatically send copies of field errors to the form. Use `fieldErrorTarget: 'field-and-self'` on form or group validators.

  `fieldErrorTarget` can now control where schemas process errors. It has three modes:

  - `'field'` (default) - Field errors are only sent to the field it targets.
  - `'field-and-self'` - Field errors are sent to the field it targets, and a copy is sent to the form array.
  - `'self'` - Fields do not receive errors, only the form.

- [#2529](https://github.com/TanStack/form/pull/2529) [`f564944`](https://github.com/TanStack/form/commit/f564944005d0e14a8b9f96a0ab5f1288a08511c9) - Feat: Allow recursive types for form values

- [#2494](https://github.com/TanStack/form/pull/2494) [`75123a4`](https://github.com/TanStack/form/commit/75123a4c9a208a61ba376216a27c210fb52f6ad5) - Allow `form.ArrayField` to react to meta changes with `subscribeToMeta?: boolean`

- [#2509](https://github.com/TanStack/form/pull/2509) [`f8fa54b`](https://github.com/TanStack/form/commit/f8fa54bff8ecfafedb3fabb1e39280164de0ca99) - BREAKING: default options defined in `createFormHook` changed shape

  Each default option can now be configured to allow replacement or merging of local defaults.
  Example:

  ```ts
  // defaultFormOptions, defaultFormGroupOptions, defaultFieldOptions are now within `defaultOptions`:
  defaultOptions: {
    forms: {
      // Direct assignment still works as usual
      errorVisibility: ({ fieldState }) => fieldState.meta.isBlurred,
    },
    fields: {
      // Determine what the merge behaviour should be
      // replaceDefault - Local option completely replaces default
      // defaultFirst - for functions, default option is called first. For arrays, default items come first.
      // localFirst - the inverse of defaultFirst.
      listeners: {
        value: [auditListener],
        behaviour: 'defaultFirst',
      },
    },
  },
  ```

- [#2489](https://github.com/TanStack/form/pull/2489) [`c823e49`](https://github.com/TanStack/form/commit/c823e49fa32e32191ba636c3b5dbfdce412eb1ae) - - `getFormHookHelpers()` now returns `formComponent`, `fieldComponent` and `formContext`.

  - Omitted `field` or `form` props in form composition now respect union props

  BREAKING changes:

  - `createFormHook` no longer returns `useFormContext`. Use `formComponent.create` instead.
  - `form.AppForm` no longer exists, as the new `formComponent.create` does not need it.

  - `fieldComponent` and `fieldBrand` both changed their API approach. The new approach no longer needs the separation.

  | Old implementation                                            | New implementation                                                             |
  | ------------------------------------------------------------- | ------------------------------------------------------------------------------ |
  | `const { fieldComponent, fieldBrand } = getFormHookHelpers()` | `const { fieldComponent, formComponent } = getFormHookHelpers()`               |
  | `fieldComponent.strict(TextInput, 'field')`                   | `fieldComponent.strict()({ component: TextInput, replaceProperty: 'field' })`  |
  | `fieldComponent.loose(FieldErrors, 'field')`                  | `fieldComponent.loose()({ component: FieldErrors, replaceProperty: 'field' })` |
  | `fieldBrand.strict<string>()(Adornment)`                      | `fieldComponent.strict<string>()({ component: Adornment })`                    |
  | `fieldBrand.loose<unknown>()(Description)`                    | `fieldComponent.loose<unknown>()({ component: Description })`                  |

- [#2525](https://github.com/TanStack/form/pull/2525) [`af56495`](https://github.com/TanStack/form/commit/af564954317f44ec35a94159107ce89f4ef82383) - Feat: Port `onSubmitMeta` from v1

- [#2528](https://github.com/TanStack/form/pull/2528) [`a81e555`](https://github.com/TanStack/form/commit/a81e5553dba94b5e4d19c724924ba64208c3c1ef) - BREAKING: parseIssues has been removed due to schema library compatability issues. It has been replaced with
  `parseWithSchema` and `parseWithSchemaAsync` respectively.

- [#2450](https://github.com/TanStack/form/pull/2450) [`c29caaf`](https://github.com/TanStack/form/commit/c29caaf922175fd2a5997636ab1c7ec2dccd1514) - Field groups can now be nested

### Patch Changes

- [#2482](https://github.com/TanStack/form/pull/2482) [`4e5901f`](https://github.com/TanStack/form/commit/4e5901f65e9d746a3ab9dd18d9815a053ec78d77) - Removed duplicated logic for validators and listeners

- [#2442](https://github.com/TanStack/form/pull/2442) [`7c7d786`](https://github.com/TanStack/form/commit/7c7d78678cdd7061b614b88dd2d5af245799a7cd) - BREAKING: `runOnSubmit` has been renamed in favor of `skipOnSubmit`. That way, it's easier to explain what happens when you omit the property.

  Migration:

  - rename `runOnSubmit` to `skipOnSubmit`
  - invert the condition you returned.

- [#2532](https://github.com/TanStack/form/pull/2532) [`3602d13`](https://github.com/TanStack/form/commit/3602d13c2575952dd07c70e1914cfe15a507312b) - Refactor: `fieldComponents` and `formComponents` are now optional in `createFormHook`

- [#2522](https://github.com/TanStack/form/pull/2522) [`c45a321`](https://github.com/TanStack/form/commit/c45a321955e1191d11bd90213b3862cd2d555adf) - BREAKING: Helper types have been renamed to be more consistent

  Each adapter now uses the naming of `AdapterForm` and `AdapterFormField`. For React, that would be `ReactForm` and `ReactFormField`

  Examples for React:

  | Type before         | After               |
  | ------------------- | ------------------- |
  | `AnyFormApi`        | `ReactForm`         |
  | `ReactFormType<T>`  | `ReactForm<T>`      |
  | `AnyFieldApi`       | `ReactFormField`    |
  | `FieldWithValue<T>` | `ReactFormField<T>` |

- [#2505](https://github.com/TanStack/form/pull/2505) [`fef67fd`](https://github.com/TanStack/form/commit/fef67fde6e4242283507a12e6e47768655cc1d8a) - Fix: Submit errors should now properly infer for components
  Fix: `formOptions` should now autocomplete properly for VSCode

- [#2527](https://github.com/TanStack/form/pull/2527) [`e7a9de9`](https://github.com/TanStack/form/commit/e7a9de9542844000de73e1b18de5c0acfed639a0) - Perf: Change generics and boost type performance
- Updated dependencies [[`8e09db8`](https://github.com/TanStack/form/commit/8e09db8da47f8cac860c4b74e64947c0cda5f41f), [`27ddd4a`](https://github.com/TanStack/form/commit/27ddd4ae5bf21fb2f9f204d6475d3a665f223e19), [`f564944`](https://github.com/TanStack/form/commit/f564944005d0e14a8b9f96a0ab5f1288a08511c9), [`4e5901f`](https://github.com/TanStack/form/commit/4e5901f65e9d746a3ab9dd18d9815a053ec78d77), [`7c7d786`](https://github.com/TanStack/form/commit/7c7d78678cdd7061b614b88dd2d5af245799a7cd), [`c45a321`](https://github.com/TanStack/form/commit/c45a321955e1191d11bd90213b3862cd2d555adf), [`f64526a`](https://github.com/TanStack/form/commit/f64526ad7be23d91a03f7ea6408364c21e5d8535), [`f8fa54b`](https://github.com/TanStack/form/commit/f8fa54bff8ecfafedb3fabb1e39280164de0ca99), [`af56495`](https://github.com/TanStack/form/commit/af564954317f44ec35a94159107ce89f4ef82383), [`fef67fd`](https://github.com/TanStack/form/commit/fef67fde6e4242283507a12e6e47768655cc1d8a), [`a81e555`](https://github.com/TanStack/form/commit/a81e5553dba94b5e4d19c724924ba64208c3c1ef), [`e7a9de9`](https://github.com/TanStack/form/commit/e7a9de9542844000de73e1b18de5c0acfed639a0), [`c29caaf`](https://github.com/TanStack/form/commit/c29caaf922175fd2a5997636ab1c7ec2dccd1514)]:
  - @tanstack/form-core@2.0.0-alpha.4

## 2.0.0-alpha.3

### Major Changes

- Release the first alpha of TanStack Form v2.

### Minor Changes

- Feature: Specify default options for `createFormHook`

- Add default form, field, and form group options to `createFormHook`.

- [#2426](https://github.com/TanStack/form/pull/2426) [`395d61c`](https://github.com/TanStack/form/commit/395d61ccec8ed6d7ee75b0e00e6196909e866cb7) - BREAKING: `schemaOutputs` no longer exists. It is superceded by `validatorOutputs`. This is only a name change, the schema's result is the same as before

  `validatorOutputs` now allows a callback validator to specify data that the submit function should know. Schemas do this
  automatically, but now you can do it manually as well:
  `run: ({ createOutput }) => createOutput('This is not a validation error and onSubmit can use this')`

  The current map is:

  | Validator                  | `onSubmit: ({ validatorOutputs }) => ...` |
  | -------------------------- | ----------------------------------------- |
  | Schema                     | Schema's output data                      |
  | `createOutput(X)`          | `X`                                       |
  | Default callback validator | `undefined`                               |
  | Validation error           | N/A, `onSubmit` doesn't run               |

- [#2365](https://github.com/TanStack/form/pull/2365) [`f8bbc25`](https://github.com/TanStack/form/commit/f8bbc25affcf5560b1da0c9c357fd62ef2108dd9) - Feat: Field groups may now omit identity bindings like `fields={{ a: 'a' }}`

- [#2369](https://github.com/TanStack/form/pull/2369) [`28c693f`](https://github.com/TanStack/form/commit/28c693fdeccd4efcbbdbf68c76db05dd5b3b4be8) - Feat: Field and Form components can now be nested to create namespaces.

### Patch Changes

- Refactor: Adapter `formOptions`/`appFormOptions` no longer shim the core types and runtime.

  BREAKING: `formOptions.looseSchema` and `formOptions.strictSchema` now require a schema as
  first parameter. This locks down inference to get the best type safety out of it vs. the options object alone.

  Fix: `formOptions.looseSchema` now allows `defaultValues` to omit properties instead of
  requiring them to be explicitly undefined.

- Fix: Subscription selectors now infer tuple return values without requiring `as const`.

- [#2434](https://github.com/TanStack/form/pull/2434) [`fceed8a`](https://github.com/TanStack/form/commit/fceed8a15888a7d9d8bbfaceeae6efeeb02779c2) - Provide the field context inside App Form `ArrayField`, so registered field components render there instead of throwing.
- Updated dependencies [[`584fcd9`](https://github.com/TanStack/form/commit/584fcd960a02590fe17a56fdd0648c50a5d584d6), [`a679245`](https://github.com/TanStack/form/commit/a679245889285779747444c2e64de5473aacc4db), [`395d61c`](https://github.com/TanStack/form/commit/395d61ccec8ed6d7ee75b0e00e6196909e866cb7), [`f8bbc25`](https://github.com/TanStack/form/commit/f8bbc25affcf5560b1da0c9c357fd62ef2108dd9)]:
  - @tanstack/form-core@2.0.0-alpha.3

## 2.0.0-alpha.2

### Minor Changes

- [#2343](https://github.com/TanStack/form/pull/2343) [`532cba4`](https://github.com/TanStack/form/commit/532cba44680609577f75020918cdf264dadf51dd) - Feature: Specify default options for `createFormHook`

### Patch Changes

- [#2348](https://github.com/TanStack/form/pull/2348) [`4e37c69`](https://github.com/TanStack/form/commit/4e37c69b8acc1428149ece979ffe2ba3190c15d3) - Refactor: Adapter `formOptions`/`appFormOptions` no longer shim the core types and runtime.

  BREAKING: `formOptions.looseSchema` and `formOptions.strictSchema` now require a schema as
  first parameter. This locks down inference to get the best type safety out of it vs. the options object alone.

  Fix: `formOptions.looseSchema` now allows `defaultValues` to omit properties instead of
  requiring them to be explicitly undefined.

- [#2339](https://github.com/TanStack/form/pull/2339) [`c7e102b`](https://github.com/TanStack/form/commit/c7e102bcf134b12a402d6f80f6c3c63ce377a1e9) - Fix: Subscription selectors now infer tuple return values without requiring `as const`.

- Updated dependencies [[`532cba4`](https://github.com/TanStack/form/commit/532cba44680609577f75020918cdf264dadf51dd), [`4e37c69`](https://github.com/TanStack/form/commit/4e37c69b8acc1428149ece979ffe2ba3190c15d3), [`c7e102b`](https://github.com/TanStack/form/commit/c7e102bcf134b12a402d6f80f6c3c63ce377a1e9), [`63c9ea3`](https://github.com/TanStack/form/commit/63c9ea32b4efa95897e42a729406b89e0e92a708)]:
  - @tanstack/form-core@2.0.0-alpha.2

## 2.0.0-alpha.1

### Minor Changes

- [#2336](https://github.com/TanStack/form/pull/2336) [`2ebad6a`](https://github.com/TanStack/form/commit/2ebad6a45dc2b9dd129bb44e9131f0515a789617) - Add default form, field, and form group options to `createFormHook`.

### Patch Changes

- Updated dependencies [[`547cbea`](https://github.com/TanStack/form/commit/547cbea2eebeb0b9ec8a6e9141d35fbf4d963429), [`46c12c7`](https://github.com/TanStack/form/commit/46c12c773932c0e7c89a2deb9c4aadd747973348), [`4341660`](https://github.com/TanStack/form/commit/43416603987c14a2c9435ba367488068805589a6), [`fc424c0`](https://github.com/TanStack/form/commit/fc424c072197e70549460ca221c687562d138b9b)]:
  - @tanstack/form-core@2.0.0-alpha.1

## 2.0.0-alpha.0

### Major Changes

- [#2288](https://github.com/TanStack/form/pull/2288) [`e68d53b`](https://github.com/TanStack/form/commit/e68d53b6882904f4606eae3481d11a0ca50ccd24) - Release the first alpha of TanStack Form v2.

### Patch Changes

- Updated dependencies [[`e68d53b`](https://github.com/TanStack/form/commit/e68d53b6882904f4606eae3481d11a0ca50ccd24)]:
  - @tanstack/form-core@2.0.0-alpha.0

## 1.33.3

### Patch Changes

- Updated dependencies []:
  - @tanstack/form-core@1.33.3

## 1.33.2

### Patch Changes

- [#2240](https://github.com/TanStack/form/pull/2240) [`d756476`](https://github.com/TanStack/form/commit/d756476b3ce5e6618a062b929a4a256fa0f4d683) - Use fresh FieldApi in current render on name change

- Updated dependencies []:
  - @tanstack/form-core@1.33.2

## 1.33.1

### Patch Changes

- [#2206](https://github.com/TanStack/form/pull/2206) [`df52a12`](https://github.com/TanStack/form/commit/df52a12c8772cb025bfba6773c5ff0a488211662) - Re-export `useSelector` from TanStack Store adapters and document migration from deprecated `useStore` (fixes [#2203](https://github.com/TanStack/form/issues/2203)).

- Updated dependencies [[`3c57f6d`](https://github.com/TanStack/form/commit/3c57f6d4311f823ab39374417edb5fae544ad15a), [`7b3012b`](https://github.com/TanStack/form/commit/7b3012b03e706cc409c2952964145a11a300d7fe), [`741da6b`](https://github.com/TanStack/form/commit/741da6bb659a319acaa55292564999fcbbc90012), [`3c57f6d`](https://github.com/TanStack/form/commit/3c57f6d4311f823ab39374417edb5fae544ad15a), [`6cd477a`](https://github.com/TanStack/form/commit/6cd477a97df9612019d8a2d9c97f2e86b1b59256), [`887a129`](https://github.com/TanStack/form/commit/887a1293375a168452e82b0fb482841ec02ad77f)]:
  - @tanstack/form-core@1.33.1

## 1.33.1

### Patch Changes

- Re-export `useSelector` from `@tanstack/react-store` (fixes [#2203](https://github.com/TanStack/form/issues/2203)). `useStore` remains available but is deprecated; prefer `import { useSelector } from '@tanstack/react-form'`.

## 1.33.0

### Minor Changes

- [#2128](https://github.com/TanStack/form/pull/2128) [`808f158`](https://github.com/TanStack/form/commit/808f158b62c08f69689a7b652c35989d717f9014) - Added FormGroup API

### Patch Changes

- Updated dependencies [[`808f158`](https://github.com/TanStack/form/commit/808f158b62c08f69689a7b652c35989d717f9014)]:
  - @tanstack/form-core@1.33.0

## 1.32.1

### Patch Changes

- Updated dependencies [[`b402d7a`](https://github.com/TanStack/form/commit/b402d7ab134adca0d0d4647af12fde9b490c08f7), [`d0d941d`](https://github.com/TanStack/form/commit/d0d941dc1a4bd4ac15bb38a9ca1b4a863a3f418e)]:
  - @tanstack/form-core@1.32.1

## 1.32.0

### Patch Changes

- re-render arrays when length doesn't change but values do ([#2172](https://github.com/TanStack/form/pull/2172))

- Updated dependencies [[`5dd1ed4`](https://github.com/TanStack/form/commit/5dd1ed4e9eb0fb9c3f8909dfb58236c07c27739d), [`556e35e`](https://github.com/TanStack/form/commit/556e35e30ad75f536ae253960a371c32ae138e29), [`427b3d9`](https://github.com/TanStack/form/commit/427b3d9fd516b8222339ae7e8e38844f198c5d7a), [`01f51b5`](https://github.com/TanStack/form/commit/01f51b54f551e1cb052b222652fbf6e05c9f2b44), [`4d250c0`](https://github.com/TanStack/form/commit/4d250c0c10433484ba6f622d94ca1a56bd0768d0)]:
  - @tanstack/form-core@1.32.0

## 1.31.0

### Patch Changes

- Updated dependencies []:
  - @tanstack/form-core@1.31.0

## 1.30.0

### Patch Changes

- Updated dependencies []:
  - @tanstack/form-core@1.30.0

## 1.29.3

### Patch Changes

- Updated dependencies []:
  - @tanstack/form-core@1.29.3

## 1.29.2

### Patch Changes

- Remove errant `Field.Field` usage and `useForm().useField()` ([`94f9841`](https://github.com/TanStack/form/commit/94f984161a8d4c5cb41aa37b61d63d5744ef01d5))

- Updated dependencies []:
  - @tanstack/form-core@1.29.2

## 1.29.1

### Patch Changes

- Updated dependencies [[`6b8aa1e`](https://github.com/TanStack/form/commit/6b8aa1e92d883dfbdddbd5f0393a31d2e7120d3d)]:
  - @tanstack/form-core@1.29.1

## 1.29.0

### Minor Changes

- Adds extension method to AppForm allowing for teams to extend upstream AppForms ([#2106](https://github.com/TanStack/form/pull/2106))

### Patch Changes

- Updated dependencies []:
  - @tanstack/form-core@1.29.0

## 1.28.6

### Patch Changes

- fix(core): field unmount ([#2068](https://github.com/TanStack/form/pull/2068))

- Updated dependencies [[`7a1428d`](https://github.com/TanStack/form/commit/7a1428d6ce2806069b3d7b8f8b2aacc26315b771)]:
  - @tanstack/form-core@1.28.6

## 1.28.5

### Patch Changes

- Reimplement fallback selector for Subscribe component ([#2071](https://github.com/TanStack/form/pull/2071))

- Use a named function for the `withForm` HOC return to enable Fast Refresh. ([#2067](https://github.com/TanStack/form/pull/2067))

- Updated dependencies [[`39932c1`](https://github.com/TanStack/form/commit/39932c1da28b5e4ea4b73f8b488d92fc100ccc41)]:
  - @tanstack/form-core@1.28.5

## 1.28.4

### Patch Changes

- Refactor internals for substancially faster performance ([#2035](https://github.com/TanStack/form/pull/2035))

- Updated dependencies [[`f88faaf`](https://github.com/TanStack/form/commit/f88faaf72d265fdcbe99887421bd97dd03cb703e)]:
  - @tanstack/form-core@1.28.4

## 1.28.3

### Patch Changes

- form arrays now work again ([#2041](https://github.com/TanStack/form/pull/2041))

- Updated dependencies [[`0b3952d`](https://github.com/TanStack/form/commit/0b3952d9805b4f1756829faa012e4112c14859a7)]:
  - @tanstack/form-core@1.28.3

## 1.28.2

### Patch Changes

- Updated dependencies [[`a07862d`](https://github.com/TanStack/form/commit/a07862de23ea008c7dd3821edd880b6ebc569016)]:
  - @tanstack/form-core@1.28.2

## 1.28.1

### Patch Changes

- Fix compile error with webpack when using react v17 ([#1982](https://github.com/TanStack/form/pull/1982))

- Fix various issues with SSR. Things should now work as-expected in many many more scenarios than before ([#1890](https://github.com/TanStack/form/pull/1890))

- Updated dependencies [[`72d970a`](https://github.com/TanStack/form/commit/72d970add6ab682d733e35a95e5e1f44efb695d2)]:
  - @tanstack/form-core@1.28.1

## 1.28.0

### Minor Changes

- add `useTypedAppFormContext` ([#1826](https://github.com/TanStack/form/pull/1826))

### Patch Changes

- fix: flatten errors consistently when validating before field mount ([#2003](https://github.com/TanStack/form/pull/2003))

  Fixed an issue where `field.errors` was incorrectly nested as `[[error]]` instead of `[error]` when `form.validate()` was called manually before a field was mounted. The `flat(1)` operation is now applied by default unless `disableErrorFlat` is explicitly set to true, ensuring consistent error structure regardless of when validation occurs.

- Updated dependencies [[`41faffe`](https://github.com/TanStack/form/commit/41faffee657e753b37132275c2255d29fdd3f325), [`7f2453b`](https://github.com/TanStack/form/commit/7f2453baf8c852adfab2475fa3f110f597b24c52)]:
  - @tanstack/form-core@1.28.0

## 1.27.7

### Patch Changes

- Updated dependencies [[`3519cce`](https://github.com/TanStack/form/commit/3519cce63072e87989bfa1b83b845e8d645d2725)]:
  - @tanstack/form-core@1.27.7

## 1.27.6

### Patch Changes

- Updated dependencies [[`c526378`](https://github.com/TanStack/form/commit/c5263786ed8b12144837ddb87f43c87fa4efc2d4)]:
  - @tanstack/form-core@1.27.6

## 1.27.5

### Patch Changes

- Updated dependencies [[`36fa503`](https://github.com/TanStack/form/commit/36fa503f21c59e68138a21de7038bf941a579b55), [`01b24a9`](https://github.com/TanStack/form/commit/01b24a9aa54f7d908830af352cacd51fddf65bbe)]:
  - @tanstack/form-core@1.27.5

## 1.27.4

### Patch Changes

- fix(react-form): prevent array field re-render when child property changes ([#1930](https://github.com/TanStack/form/pull/1930))

  Array fields with `mode="array"` were incorrectly re-rendering when a property on any array element was mutated. This was a regression introduced in v1.27.0 by the React Compiler compatibility changes.

  The fix ensures that `mode="array"` fields only re-render when the array length changes (items added/removed), not when individual item properties are modified.

  Fixes #1925

- Updated dependencies [[`c753d5e`](https://github.com/TanStack/form/commit/c753d5eca5021c231bcdfd5f0a337156958fcde1)]:
  - @tanstack/form-core@1.27.4

## 1.27.3

### Patch Changes

- Updated dependencies [[`c2ecf5d`](https://github.com/TanStack/form/commit/c2ecf5d6df0034d2db982f9b55aed963d94a76a3)]:
  - @tanstack/form-core@1.27.3

## 1.27.2

### Patch Changes

- use React 18's useId hook by default for formId generation, only calling Math.random() as a fallback if no formId is provided. ([#1913](https://github.com/TanStack/form/pull/1913))

- fix(react-form): ensure `FormApi.handleSubmit` returns a promise again ([#1924](https://github.com/TanStack/form/pull/1924))

- Updated dependencies []:
  - @tanstack/form-core@1.27.2

## 1.27.1

### Patch Changes

- Fix issues with methods not being present in React adapter ([#1903](https://github.com/TanStack/form/pull/1903))

- Updated dependencies [[`3b080ec`](https://github.com/TanStack/form/commit/3b080ec1faefa9894c0f73880dbff680888e6a9a)]:
  - @tanstack/form-core@1.27.1

## 1.27.0

### Patch Changes

- Minorly improve performance and fix issues with Start ([#1882](https://github.com/TanStack/form/pull/1882))

- Fixed issues with React Compiler ([#1893](https://github.com/TanStack/form/pull/1893))

- Remove useId for react 17 user compatibility, replaced with uuid ([#1850](https://github.com/TanStack/form/pull/1850))

- Updated dependencies [[`8afbfc3`](https://github.com/TanStack/form/commit/8afbfc39d7373ec2b516f7c8ff5585ca44098cc1), [`4e92a91`](https://github.com/TanStack/form/commit/4e92a913e109f54463be572cdc3f09232e9d2701)]:
  - @tanstack/form-core@1.27.0

## 1.26.0

### Patch Changes

- Updated dependencies [[`74f40e7`](https://github.com/TanStack/form/commit/74f40e7d0a862dcb4dbda3481b3a23482883a0a2)]:
  - @tanstack/form-core@1.26.0

## 1.25.0

### Minor Changes

- Update Start to Release Candidate version. Extracted start, remix and nextJs adapters to the respective libraries @tanstack/react-form-start, @tanstack/react-form-remix, and @tanstack/react-form-nextjs, ([#1771](https://github.com/TanStack/form/pull/1771))

### Patch Changes

- Updated dependencies [[`004835f`](https://github.com/TanStack/form/commit/004835fbc113f36ac32fc5691ad27bc00813f389)]:
  - @tanstack/form-core@1.25.0

## 1.23.9

### Patch Changes

- Updated dependencies [[`8ede6d0`](https://github.com/TanStack/form/commit/8ede6d0bb5615a105f54c13d3160d0243ea6c041)]:
  - @tanstack/form-core@1.24.5

## 1.23.8

### Patch Changes

- Allow interfaces to be assigned to `withFieldGroup`'s `props`. ([#1816](https://github.com/TanStack/form/pull/1816))

- Allow returning all other `ReactNode`s not just `JSX.Element` in the `render` function of `withForm` and `withFieldGroup`. ([#1817](https://github.com/TanStack/form/pull/1817))

- form-core: Optimise event client emissions and minor layout tweaks ([#1758](https://github.com/TanStack/form/pull/1758))

- Updated dependencies [[`94631cb`](https://github.com/TanStack/form/commit/94631cb97dea611de69a900c89b7e8dfe0eeee37)]:
  - @tanstack/form-core@1.24.4

## 1.23.7

### Patch Changes

- Updated dependencies [[`33cce81`](https://github.com/TanStack/form/commit/33cce812cbfeb42aa7457bab220a807ff5c4ba7f)]:
  - @tanstack/form-core@1.24.3: respect dontValidate option in formApi array modifiers ([#1775](https://github.com/TanStack/form/pull/1775))

## 1.23.6

### Patch Changes

- Updated dependencies [[`74af33e`](https://github.com/TanStack/form/commit/74af33eb80218b8cec8642b64ce7e69a62a65248)]:
  - @tanstack/form-core@1.24.2: prevent runtime errors when using `deleteField` ([#1706](https://github.com/TanStack/form/pull/1706))

## 1.23.5

### Patch Changes

- Updated dependencies [[`2cfe44c`](https://github.com/TanStack/form/commit/2cfe44ce1e35235ae37ee260dc943a94c9feb71d)]:
  - @tanstack/form-core@1.24.1

## 1.23.4

### Patch Changes

- Updated dependencies [[`c978946`](https://github.com/TanStack/form/commit/c97894688c6f5f1953a87c26890e156ecb0bcaab)]:
  - @tanstack/form-core@1.24.0

## 1.23.3

### Patch Changes

- Updated dependencies [[`f608267`](https://github.com/TanStack/form/commit/f6082674290a2ec5bc1d3ae33f193539ac7fc4b6)]:
  - @tanstack/form-core@1.23.3

## 1.23.2

### Patch Changes

- Updated dependencies [[`7cf3728`](https://github.com/TanStack/form/commit/7cf3728a7b75e077802b427db2a387e36b23682a)]:
  - @tanstack/form-core@1.23.2

## 1.23.1

### Patch Changes

- Updated dependencies [[`db96886`](https://github.com/TanStack/form/commit/db96886a8bf9d3d944bf09fc050b4c2c4b514851)]:
  - @tanstack/form-core@1.23.1

## 1.23.0

### Patch Changes

- Updated dependencies [[`773c1b8`](https://github.com/TanStack/form/commit/773c1b8d9e1b82b5403633691de22f1a1e188d4f), [`1e36222`](https://github.com/TanStack/form/commit/1e362224d3086f67d8a49839d196edd7aa78c04d)]:
  - @tanstack/form-core@1.23.0

## 1.21.1

### Patch Changes

- Updated dependencies [[`d2b6063`](https://github.com/TanStack/form/commit/d2b6063c0fc5406235f8be5462c19497717dfd0d)]:
  - @tanstack/form-core@1.22.0
