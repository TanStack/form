import type { AnyFieldMeta, FieldApi, FormApi } from '@tanstack/form-core'
import type { AnyInternalFieldApi } from '@tanstack/form-core/internals'
import type { ShallowRef } from 'vue'

/**
 * The public field shared by slots and injected components. State getters
 * track the existing subscription in the component that reads them, while
 * handlers follow the current core field after a reset or name change.
 */
export function createFieldView(
  fieldApi: ShallowRef<AnyInternalFieldApi>,
  name: Readonly<ShallowRef<string>>,
  selection: ShallowRef<unknown>,
  meta: ShallowRef<AnyFieldMeta>,
): FieldApi<any, any, FormApi<any, any, any>> {
  return {
    get form() {
      return fieldApi.value.form
    },
    get name() {
      void name.value
      return fieldApi.value.name
    },
    get store() {
      return fieldApi.value.store
    },
    get value() {
      void selection.value
      return fieldApi.value.value
    },
    get meta() {
      return meta.value
    },
    get errors() {
      return meta.value.errors
    },
    handleChange: (value, options) =>
      fieldApi.value.handleChange(value, options),
    handleBlur: () => fieldApi.value.handleBlur(),
    reset: (options) => fieldApi.value.reset(options),
    swapValues: (indexA, indexB) => fieldApi.value.swapValues(indexA, indexB),
    moveValue: (fromIndex, toIndex, options) =>
      fieldApi.value.moveValue(fromIndex, toIndex, options),
    pushValue: (value, options) => fieldApi.value.pushValue(value, options),
    insertValue: (index, value, options) =>
      fieldApi.value.insertValue(index, value, options),
    clearValues: (options) => fieldApi.value.clearValues(options),
    replaceValue: (index, value, options) =>
      fieldApi.value.replaceValue(index, value, options),
    removeValue: (index, options) => fieldApi.value.removeValue(index, options),
    filterValues: (predicate, options) =>
      fieldApi.value.filterValues(predicate, options),
  }
}
