# @tanstack/preact-form

## 2.0.0-alpha.5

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

- [#2525](https://github.com/TanStack/form/pull/2525) [`af56495`](https://github.com/TanStack/form/commit/af564954317f44ec35a94159107ce89f4ef82383) - Feat: Port `onSubmitMeta` from v1

- [#2450](https://github.com/TanStack/form/pull/2450) [`c29caaf`](https://github.com/TanStack/form/commit/c29caaf922175fd2a5997636ab1c7ec2dccd1514) - Field groups can now be nested

### Patch Changes

- [#2482](https://github.com/TanStack/form/pull/2482) [`4e5901f`](https://github.com/TanStack/form/commit/4e5901f65e9d746a3ab9dd18d9815a053ec78d77) - Removed duplicated logic for validators and listeners

- [#2442](https://github.com/TanStack/form/pull/2442) [`7c7d786`](https://github.com/TanStack/form/commit/7c7d78678cdd7061b614b88dd2d5af245799a7cd) - BREAKING: `runOnSubmit` has been renamed in favor of `skipOnSubmit`. That way, it's easier to explain what happens when you omit the property.

  Migration:

  - rename `runOnSubmit` to `skipOnSubmit`
  - invert the condition you returned.

- [#2522](https://github.com/TanStack/form/pull/2522) [`c45a321`](https://github.com/TanStack/form/commit/c45a321955e1191d11bd90213b3862cd2d555adf) - BREAKING: Helper types have been renamed to be more consistent

  Each adapter now uses the naming of `AdapterForm` and `AdapterFormField`. For React, that would be `ReactForm` and `ReactFormField`

  Examples for React:

  | Type before         | After               |
  | ------------------- | ------------------- |
  | `AnyFormApi`        | `ReactForm`         |
  | `ReactFormType<T>`  | `ReactForm<T>`      |
  | `AnyFieldApi`       | `ReactFormField`    |
  | `FieldWithValue<T>` | `ReactFormField<T>` |

- [#2527](https://github.com/TanStack/form/pull/2527) [`e7a9de9`](https://github.com/TanStack/form/commit/e7a9de9542844000de73e1b18de5c0acfed639a0) - Perf: Change generics and boost type performance
- Updated dependencies [[`8e09db8`](https://github.com/TanStack/form/commit/8e09db8da47f8cac860c4b74e64947c0cda5f41f), [`27ddd4a`](https://github.com/TanStack/form/commit/27ddd4ae5bf21fb2f9f204d6475d3a665f223e19), [`f564944`](https://github.com/TanStack/form/commit/f564944005d0e14a8b9f96a0ab5f1288a08511c9), [`4e5901f`](https://github.com/TanStack/form/commit/4e5901f65e9d746a3ab9dd18d9815a053ec78d77), [`7c7d786`](https://github.com/TanStack/form/commit/7c7d78678cdd7061b614b88dd2d5af245799a7cd), [`c45a321`](https://github.com/TanStack/form/commit/c45a321955e1191d11bd90213b3862cd2d555adf), [`f64526a`](https://github.com/TanStack/form/commit/f64526ad7be23d91a03f7ea6408364c21e5d8535), [`f8fa54b`](https://github.com/TanStack/form/commit/f8fa54bff8ecfafedb3fabb1e39280164de0ca99), [`af56495`](https://github.com/TanStack/form/commit/af564954317f44ec35a94159107ce89f4ef82383), [`fef67fd`](https://github.com/TanStack/form/commit/fef67fde6e4242283507a12e6e47768655cc1d8a), [`a81e555`](https://github.com/TanStack/form/commit/a81e5553dba94b5e4d19c724924ba64208c3c1ef), [`e7a9de9`](https://github.com/TanStack/form/commit/e7a9de9542844000de73e1b18de5c0acfed639a0), [`c29caaf`](https://github.com/TanStack/form/commit/c29caaf922175fd2a5997636ab1c7ec2dccd1514)]:
  - @tanstack/form-core@2.0.0-alpha.4

## 2.0.0-alpha.3

### Major Changes

- Release the first alpha of TanStack Form v2.

### Minor Changes

- Feature: Specify default options for `createFormHook`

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

### Patch Changes

- Updated dependencies [[`547cbea`](https://github.com/TanStack/form/commit/547cbea2eebeb0b9ec8a6e9141d35fbf4d963429), [`46c12c7`](https://github.com/TanStack/form/commit/46c12c773932c0e7c89a2deb9c4aadd747973348), [`4341660`](https://github.com/TanStack/form/commit/43416603987c14a2c9435ba367488068805589a6), [`fc424c0`](https://github.com/TanStack/form/commit/fc424c072197e70549460ca221c687562d138b9b)]:
  - @tanstack/form-core@2.0.0-alpha.1

## 2.0.0-alpha.0

### Major Changes

- [#2288](https://github.com/TanStack/form/pull/2288) [`e68d53b`](https://github.com/TanStack/form/commit/e68d53b6882904f4606eae3481d11a0ca50ccd24) - Release the first alpha of TanStack Form v2.

### Patch Changes

- Updated dependencies [[`e68d53b`](https://github.com/TanStack/form/commit/e68d53b6882904f4606eae3481d11a0ca50ccd24)]:
  - @tanstack/form-core@2.0.0-alpha.0

## 1.30.3

### Patch Changes

- Updated dependencies []:
  - @tanstack/form-core@1.33.3

## 1.30.2

### Patch Changes

- Updated dependencies []:
  - @tanstack/form-core@1.33.2

## 1.30.1

### Patch Changes

- [#2206](https://github.com/TanStack/form/pull/2206) [`df52a12`](https://github.com/TanStack/form/commit/df52a12c8772cb025bfba6773c5ff0a488211662) - Re-export `useSelector` from TanStack Store adapters and document migration from deprecated `useStore` (fixes [#2203](https://github.com/TanStack/form/issues/2203)).

- Updated dependencies [[`3c57f6d`](https://github.com/TanStack/form/commit/3c57f6d4311f823ab39374417edb5fae544ad15a), [`7b3012b`](https://github.com/TanStack/form/commit/7b3012b03e706cc409c2952964145a11a300d7fe), [`741da6b`](https://github.com/TanStack/form/commit/741da6bb659a319acaa55292564999fcbbc90012), [`3c57f6d`](https://github.com/TanStack/form/commit/3c57f6d4311f823ab39374417edb5fae544ad15a), [`6cd477a`](https://github.com/TanStack/form/commit/6cd477a97df9612019d8a2d9c97f2e86b1b59256), [`887a129`](https://github.com/TanStack/form/commit/887a1293375a168452e82b0fb482841ec02ad77f)]:
  - @tanstack/form-core@1.33.1

## 1.30.1

### Patch Changes

- Re-export `useSelector` from `@tanstack/preact-store` (fixes [#2203](https://github.com/TanStack/form/issues/2203)). `useStore` remains available but is deprecated.

## 1.30.0

### Minor Changes

- [#2128](https://github.com/TanStack/form/pull/2128) [`808f158`](https://github.com/TanStack/form/commit/808f158b62c08f69689a7b652c35989d717f9014) - Added FormGroup API

### Patch Changes

- Updated dependencies [[`808f158`](https://github.com/TanStack/form/commit/808f158b62c08f69689a7b652c35989d717f9014)]:
  - @tanstack/form-core@1.33.0

## 1.29.8

### Patch Changes

- Updated dependencies [[`b402d7a`](https://github.com/TanStack/form/commit/b402d7ab134adca0d0d4647af12fde9b490c08f7), [`d0d941d`](https://github.com/TanStack/form/commit/d0d941dc1a4bd4ac15bb38a9ca1b4a863a3f418e)]:
  - @tanstack/form-core@1.32.1

## 1.29.7

### Patch Changes

- re-render arrays when length doesn't change but values do ([#2172](https://github.com/TanStack/form/pull/2172))

- Updated dependencies [[`5dd1ed4`](https://github.com/TanStack/form/commit/5dd1ed4e9eb0fb9c3f8909dfb58236c07c27739d), [`556e35e`](https://github.com/TanStack/form/commit/556e35e30ad75f536ae253960a371c32ae138e29), [`427b3d9`](https://github.com/TanStack/form/commit/427b3d9fd516b8222339ae7e8e38844f198c5d7a), [`01f51b5`](https://github.com/TanStack/form/commit/01f51b54f551e1cb052b222652fbf6e05c9f2b44), [`4d250c0`](https://github.com/TanStack/form/commit/4d250c0c10433484ba6f622d94ca1a56bd0768d0)]:
  - @tanstack/form-core@1.32.0

## 1.29.6

### Patch Changes

- Updated dependencies []:
  - @tanstack/form-core@1.31.0

## 1.29.5

### Patch Changes

- Updated dependencies []:
  - @tanstack/form-core@1.30.0

## 1.29.4

### Patch Changes

- Initial release of Preact adapter ([#2148](https://github.com/TanStack/form/pull/2148))
