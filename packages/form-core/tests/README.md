# Organizing core tests

Mirror the source file’s path under `tests/`. Keep the full filename and insert `.spec` before `.ts` for runtime tests or `.test-d` for type tests.

| Source                              | Test                                         |
| ----------------------------------- | -------------------------------------------- |
| `src/FormApi/FormApi.lib.ts`        | `tests/FormApi/FormApi.lib.spec.ts`          |
| `src/utils.lib.ts`                  | `tests/utils.lib.spec.ts`                    |
| `src/FormApi/formOptions.public.ts` | `tests/FormApi/formOptions.public.test-d.ts` |

Not all tests have been ported to this system yet, but follow this convention for new tests.

## Runtime tests

Keep all members of an API in one file. Give each method, property, or constructor its own top-level `describe` named `ClassName - memberName`. For a standalone function, use just its name, such as `getBy`.

Choose the member whose contract the test covers. For example, a test that `form.reset()` clears field errors belongs under `InternalFormApi - reset`, even though it checks field state.

Add cases directly to the member’s block. If several cases share a condition, you can group them in a nested `describe` such as `when called during submission`.

## Type tests

Name the `describe` block after the type or API member, such as `DeepKeys` or `formOptions.strictSchema`. When inference depends on several types working together, describe the behavior, like `formOptions listener inference`.
