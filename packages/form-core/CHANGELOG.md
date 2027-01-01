# @tanstack/form-core

## 2.0.0-alpha.5

### Minor Changes

- [#2555](https://github.com/TanStack/form/pull/2555) [`f11becb`](https://github.com/TanStack/form/commit/f11becb95eca7671de273f377877a7c97dfb531b) - Feat: Allow per-form `fieldComponents` options

- [#2541](https://github.com/TanStack/form/pull/2541) [`0dbbb6a`](https://github.com/TanStack/form/commit/0dbbb6a4485b57600e83fdbd3493cf0a96bb2f42) - Feat: Add `createServerSubmit` building block for SSR adapters

- [#2563](https://github.com/TanStack/form/pull/2563) [`927b3b6`](https://github.com/TanStack/form/commit/927b3b6bec0d138c98ff79556b90e4a3a5cec907) - Feat: Add `keepErrors` to `form.resetField()` and `field.reset()`. Enabling it retains any errors the field has.

  BREAKING: The `field.reset` method now has an optional parameter. Direct assignments like `onClick={field.reset}` cause type errors.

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

- [#2528](https://github.com/TanStack/form/pull/2528) [`a81e555`](https://github.com/TanStack/form/commit/a81e5553dba94b5e4d19c724924ba64208c3c1ef) - BREAKING: parseIssues has been removed due to schema library compatability issues. It has been replaced with
  `parseWithSchema` and `parseWithSchemaAsync` respectively.

- [#2450](https://github.com/TanStack/form/pull/2450) [`c29caaf`](https://github.com/TanStack/form/commit/c29caaf922175fd2a5997636ab1c7ec2dccd1514) - Field groups can now be nested

### Patch Changes

- [#2466](https://github.com/TanStack/form/pull/2466) [`27ddd4a`](https://github.com/TanStack/form/commit/27ddd4ae5bf21fb2f9f204d6475d3a665f223e19) - Fix FieldWithValue name type to preserve string typing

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

- [#2477](https://github.com/TanStack/form/pull/2477) [`f64526a`](https://github.com/TanStack/form/commit/f64526ad7be23d91a03f7ea6408364c21e5d8535) - Fix: `formOptions.looseSchema` no longer turns optional schema properties into required ones, so the same schema can be passed to `validators[].run`.

- [#2505](https://github.com/TanStack/form/pull/2505) [`fef67fd`](https://github.com/TanStack/form/commit/fef67fde6e4242283507a12e6e47768655cc1d8a) - Fix: Submit errors should now properly infer for components
  Fix: `formOptions` should now autocomplete properly for VSCode

- [#2527](https://github.com/TanStack/form/pull/2527) [`e7a9de9`](https://github.com/TanStack/form/commit/e7a9de9542844000de73e1b18de5c0acfed639a0) - Perf: Change generics and boost type performance

## 2.0.0-alpha.3

### Major Changes

- Release the first alpha of TanStack Form v2.

### Minor Changes

- [#2419](https://github.com/TanStack/form/pull/2419) [`584fcd9`](https://github.com/TanStack/form/commit/584fcd960a02590fe17a56fdd0648c50a5d584d6) - Restore `field.replaceValue()` and add `form.replaceFieldValue()` for replacing an array element in place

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

- [#2436](https://github.com/TanStack/form/pull/2436) [`a679245`](https://github.com/TanStack/form/commit/a679245889285779747444c2e64de5473aacc4db) - `onSubmit` now has access to `createErrorMap`

- Refactor: Adapter `formOptions`/`appFormOptions` no longer shim the core types and runtime.

  BREAKING: `formOptions.looseSchema` and `formOptions.strictSchema` now require a schema as
  first parameter. This locks down inference to get the best type safety out of it vs. the options object alone.

  Fix: `formOptions.looseSchema` now allows `defaultValues` to omit properties instead of
  requiring them to be explicitly undefined.

- Docs: Add JSDoc to code and API sections to website

- Fix: Schema output type now properly guards against dynamically enabled validators

- Fix: Subscription selectors now infer tuple return values without requiring `as const`.

- Refactor: Use stable validator identity instead of index

- Refactor: Use stable listener identity instead of index

- Refactor: Store Form Groups on trie nodes instead of the form instance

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

- [#2344](https://github.com/TanStack/form/pull/2344) [`63c9ea3`](https://github.com/TanStack/form/commit/63c9ea32b4efa95897e42a729406b89e0e92a708) - Refactor: Use stable listener identity instead of index

## 2.0.0-alpha.1

### Patch Changes

- [#2331](https://github.com/TanStack/form/pull/2331) [`547cbea`](https://github.com/TanStack/form/commit/547cbea2eebeb0b9ec8a6e9141d35fbf4d963429) - Docs: Add JSDoc to code and API sections to website

- [#2335](https://github.com/TanStack/form/pull/2335) [`46c12c7`](https://github.com/TanStack/form/commit/46c12c773932c0e7c89a2deb9c4aadd747973348) - Fix: Schema output type now properly guards against dynamically enabled validators

- [#2333](https://github.com/TanStack/form/pull/2333) [`4341660`](https://github.com/TanStack/form/commit/43416603987c14a2c9435ba367488068805589a6) - Refactor: Use stable validator identity instead of index

- [#2326](https://github.com/TanStack/form/pull/2326) [`fc424c0`](https://github.com/TanStack/form/commit/fc424c072197e70549460ca221c687562d138b9b) - Refactor: Store Form Groups on trie nodes instead of the form instance

## 2.0.0-alpha.0

### Major Changes

- [#2288](https://github.com/TanStack/form/pull/2288) [`e68d53b`](https://github.com/TanStack/form/commit/e68d53b6882904f4606eae3481d11a0ca50ccd24) - Release the first alpha of TanStack Form v2.

## 1.33.3

## 1.33.2

## 1.33.1

### Patch Changes

- [#2236](https://github.com/TanStack/form/pull/2236) [`3c57f6d`](https://github.com/TanStack/form/commit/3c57f6d4311f823ab39374417edb5fae544ad15a) - Fix TS4023 declaration emit

- [#2233](https://github.com/TanStack/form/pull/2233) [`7b3012b`](https://github.com/TanStack/form/commit/7b3012b03e706cc409c2952964145a11a300d7fe) - Fix `FormGroupApi.distributeFieldErrors` throwing `TypeError: Cannot read properties of undefined` when a group validator returns errors for a field that is not mounted yet

- [#2120](https://github.com/TanStack/form/pull/2120) [`741da6b`](https://github.com/TanStack/form/commit/741da6bb659a319acaa55292564999fcbbc90012) - fix(form-core): clear stale onBlur errors on re-submission

- [#2236](https://github.com/TanStack/form/pull/2236) [`3c57f6d`](https://github.com/TanStack/form/commit/3c57f6d4311f823ab39374417edb5fae544ad15a) - Fix arktype usage typing in validators

- [#2056](https://github.com/TanStack/form/pull/2056) [`6cd477a`](https://github.com/TanStack/form/commit/6cd477a97df9612019d8a2d9c97f2e86b1b59256) - fix: create fieldMeta on async validation for fields with errors

- [#2143](https://github.com/TanStack/form/pull/2143) [`887a129`](https://github.com/TanStack/form/commit/887a1293375a168452e82b0fb482841ec02ad77f) - fix race condition when listening to multiple Fields in onChangeListenTo

## 1.33.0

### Minor Changes

- [#2128](https://github.com/TanStack/form/pull/2128) [`808f158`](https://github.com/TanStack/form/commit/808f158b62c08f69689a7b652c35989d717f9014) - Added FormGroup API

## 1.32.1

### Patch Changes

- [#2190](https://github.com/TanStack/form/pull/2190) [`b402d7a`](https://github.com/TanStack/form/commit/b402d7ab134adca0d0d4647af12fde9b490c08f7) - Fix array async default values not updating

- [#2152](https://github.com/TanStack/form/pull/2152) [`d0d941d`](https://github.com/TanStack/form/commit/d0d941dc1a4bd4ac15bb38a9ca1b4a863a3f418e) - Improve performance for mounting/unmounting <form.Field>

## 1.32.0

### Minor Changes

- Introduced a **Prioritized Default System** that ensures consistency between field metadata and form reset behavior. This change prioritizes field-level default values over form-level defaults across `isDefaultValue` derivation, `form.reset()`, and `form.resetField()`. This ensures that field metadata accurately reflects the state the form would return to upon reset and prevents `undefined` from being incorrectly treated as a default when a value is explicitly specified. ([#2006](https://github.com/TanStack/form/pull/2006))

### Patch Changes

- `evaluate()` incorrectly treated distinct non-plain objects with no own enumerable keys (Temporal types, RegExp, getter-only class instances) as equal because the key-iteration loop vacuously succeeded. A guard now returns `false` for such objects, falling back to referential inequality. ([#2140](https://github.com/TanStack/form/pull/2140))

- exclude undefined from FormState errors type ([`427b3d9`](https://github.com/TanStack/form/commit/427b3d9fd516b8222339ae7e8e38844f198c5d7a))

- Prevent synchronous validators from returning Promises ([#1987](https://github.com/TanStack/form/pull/1987))

- re-render arrays when length doesn't change but values do ([#2172](https://github.com/TanStack/form/pull/2172))

## 1.31.0

## 1.30.0

## 1.29.3

## 1.29.2

## 1.29.1

### Patch Changes

- Ensure fieldName is passed to custom validation logic functions ([#2127](https://github.com/TanStack/form/pull/2127))

## 1.29.0

## 1.28.6

### Patch Changes

- fix(core): field unmount ([#2068](https://github.com/TanStack/form/pull/2068))

## 1.28.5

### Patch Changes

- Upgrade packages and fixed theme pacakge missmatch ([#2072](https://github.com/TanStack/form/pull/2072))

## 1.28.4

### Patch Changes

- Refactor internals for substancially faster performance ([#2035](https://github.com/TanStack/form/pull/2035))

## 1.28.3

### Patch Changes

- form arrays now work again ([#2041](https://github.com/TanStack/form/pull/2041))

## 1.28.2

### Patch Changes

- bump @tanstack/store dependency to 0.8.0 ([#2038](https://github.com/TanStack/form/pull/2038))

## 1.28.1

### Patch Changes

- Fix various issues with SSR. Things should now work as-expected in many many more scenarios than before ([#1890](https://github.com/TanStack/form/pull/1890))

## 1.28.0

### Patch Changes

- fix: flatten errors consistently when validating before field mount ([#2003](https://github.com/TanStack/form/pull/2003))

  Fixed an issue where `field.errors` was incorrectly nested as `[[error]]` instead of `[error]` when `form.validate()` was called manually before a field was mounted. The `flat(1)` operation is now applied by default unless `disableErrorFlat` is explicitly set to true, ensuring consistent error structure regardless of when validation occurs.

- run validation for fields without instances ([#2001](https://github.com/TanStack/form/pull/2001))

## 1.27.7

### Patch Changes

- Fix double-rendering of Solid fields ([#1959](https://github.com/TanStack/form/pull/1959))

## 1.27.6

### Patch Changes

- fix(form-core): Prevent runtime errors during validation ([#1948](https://github.com/TanStack/form/pull/1948))

## 1.27.5

### Patch Changes

- fix(form-core): Resolve memory leaks for SSR / Devtools ([#1866](https://github.com/TanStack/form/pull/1866))

- Ensure dynamically rendered fields receive form validation errors ([#1691](https://github.com/TanStack/form/pull/1691))

## 1.27.4

### Patch Changes

- fix: prevent unnecessary re-renders when there are no async validators ([#1929](https://github.com/TanStack/form/pull/1929))

  Fields were re-rendering twice on each keystroke because `isValidating` was being set to `true` then `false` even when there were no async validators to run. This fix checks if there are actual async validators before toggling the `isValidating` state.

  Fixes #1130

## 1.27.3

### Patch Changes

- Bump TanStack pacer to pacer-lite for reduced custom event emissions. ([#1876](https://github.com/TanStack/form/pull/1876))

## 1.27.2

## 1.27.1

### Patch Changes

- Fix issues with methods not being present in React adapter ([#1903](https://github.com/TanStack/form/pull/1903))

## 1.27.0

### Patch Changes

- Fixed issues with React Compiler ([#1893](https://github.com/TanStack/form/pull/1893))

- Fix issue with deleteField and numeric keys ([#1891](https://github.com/TanStack/form/pull/1891))

## 1.26.0

### Patch Changes

- fix stale fields on array changes ([#1729](https://github.com/TanStack/form/pull/1729))
- allow explicitly setting `field.handleChange(undefined)` ([#1729](https://github.com/TanStack/form/pull/1729))

## 1.25.0

### Patch Changes

- Removes debug config from event client in form-core ([#1852](https://github.com/TanStack/form/pull/1852))

## 1.24.5

### Patch Changes

- - Make `fieldMeta` record type `Partial<>` to reflect runtime behaviour ([#1787](https://github.com/TanStack/form/pull/1787))

## 1.24.4

### Patch Changes

- Optimise event client emissions and minor layout tweaks ([#1758](https://github.com/TanStack/form/pull/1758))

## 1.24.3

### Patch Changes

- respect dontValidate option in formApi array modifiers ([#1775](https://github.com/TanStack/form/pull/1775))

## 1.24.2

### Patch Changes

- fix(form-core): prevent runtime errors when using `deleteField` ([#1706](https://github.com/TanStack/form/pull/1706))

## 1.24.1

### Patch Changes

- fix(form-core): call `onSubmitInvalid` even when `canSubmit` is false ([#1697](https://github.com/TanStack/form/pull/1697))

## 1.24.0

### Minor Changes

- Removes UUID from package.json for native environments. Reverts formId to a getter function. ([#1753](https://github.com/TanStack/form/pull/1753))

## 1.23.3

### Patch Changes

- Bump @tanstack/devtools-event-client to 0.3.2, patches side effects in event client. ([#1767](https://github.com/TanStack/form/pull/1767))

## 1.23.2

### Patch Changes

- fix(form-core): handle string array indices in prefixSchemaToErrors ([#1689](https://github.com/TanStack/form/pull/1689))

## 1.23.1

### Patch Changes

- bump to latest event client, for angular ssr ([#1761](https://github.com/TanStack/form/pull/1761))

## 1.23.0

### Minor Changes

- ssr, dayjs, uuid, version bump patch ([#1747](https://github.com/TanStack/form/pull/1747))

- Jumping v1.22.0 as it's incorrectly published, fixed adapter to core. ([#1749](https://github.com/TanStack/form/pull/1749))

## 1.22.0

### Minor Changes

- Bump core to match devtools, docs config update ([#1739](https://github.com/TanStack/form/pull/1739))
