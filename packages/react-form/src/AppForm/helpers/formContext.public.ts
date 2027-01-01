import type { AnyFormOptions, FormOptionsApi } from '@tanstack/form-core'
import type { FunctionComponent, ReactNode } from 'react'
import type { TanStackForm } from '../../types.public'

export interface FormContextData<
  TOptions extends AnyFormOptions | FormOptionsApi<unknown>,
> {
  Provider: FunctionComponent<{
    form: TanStackForm<TOptions>
    children?: ReactNode
  }>
  useFormContext: () => TanStackForm<TOptions>
}

export interface FormContextHelper {
  create<TOptions extends AnyFormOptions | FormOptionsApi<unknown>>(
    options: TOptions,
  ): FormContextData<TOptions>
}
