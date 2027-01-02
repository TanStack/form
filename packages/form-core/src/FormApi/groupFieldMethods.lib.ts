import type { AnyInternalFormApi } from './FormApi.lib'
import type { FormApiArrayMethods } from './FormApiArrayMethods.types.public'
import type { FormApiFieldMethods } from './FormApiFieldMethods.types.public'

type GroupMethods<T> = FormApiFieldMethods<T> & FormApiArrayMethods<T>

/** Both kinds of group resolve local paths before calling the owning form. */
export abstract class GroupFieldMethods<
  TGroupValue,
> implements GroupMethods<TGroupValue> {
  abstract readonly form: AnyInternalFormApi
  abstract _resolveFieldName(name: string): string

  getFieldValue: GroupMethods<TGroupValue>['getFieldValue'] = (name) =>
    this.form.getFieldValue(this._resolveFieldName(name))
  setFieldValue: GroupMethods<TGroupValue>['setFieldValue'] = (
    name,
    updater,
    options,
  ) => this.form.setFieldValue(this._resolveFieldName(name), updater, options)
  resetField: GroupMethods<TGroupValue>['resetField'] = (name, options) =>
    this.form.resetField(this._resolveFieldName(name), options)
  pushFieldValue: GroupMethods<TGroupValue>['pushFieldValue'] = (
    name,
    value,
    options,
  ) => this.form.pushFieldValue(this._resolveFieldName(name), value, options)
  insertFieldValue: GroupMethods<TGroupValue>['insertFieldValue'] = (
    name,
    index,
    value,
    options,
  ) =>
    this.form.insertFieldValue(
      this._resolveFieldName(name),
      index,
      value,
      options,
    )
  replaceFieldValue: GroupMethods<TGroupValue>['replaceFieldValue'] = (
    name,
    index,
    value,
    options,
  ) =>
    this.form.replaceFieldValue(
      this._resolveFieldName(name),
      index,
      value,
      options,
    )
  removeFieldValue: GroupMethods<TGroupValue>['removeFieldValue'] = (
    name,
    index,
    options,
  ) => this.form.removeFieldValue(this._resolveFieldName(name), index, options)
  swapFieldValues: GroupMethods<TGroupValue>['swapFieldValues'] = (
    name,
    indexA,
    indexB,
    options,
  ) =>
    this.form.swapFieldValues(
      this._resolveFieldName(name),
      indexA,
      indexB,
      options,
    )
  moveFieldValue: GroupMethods<TGroupValue>['moveFieldValue'] = (
    name,
    fromIndex,
    toIndex,
    options,
  ) =>
    this.form.moveFieldValue(
      this._resolveFieldName(name),
      fromIndex,
      toIndex,
      options,
    )
  clearFieldValues: GroupMethods<TGroupValue>['clearFieldValues'] = (
    name,
    options,
  ) => this.form.clearFieldValues(this._resolveFieldName(name), options)
  filterFieldValues: GroupMethods<TGroupValue>['filterFieldValues'] = (
    name,
    predicate,
    options,
  ) =>
    this.form.filterFieldValues(
      this._resolveFieldName(name),
      predicate,
      options,
    )
}
