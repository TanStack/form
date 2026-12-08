import type { AnyFormOptions, FormOptionsApi } from '@tanstack/form-core'
import type { FunctionComponent, ReactNode } from 'react'
import type { ReactForm } from '../../types.public'

export interface FormContextData<
  TOptions extends AnyFormOptions | FormOptionsApi<unknown>,
> {
  Provider: FunctionComponent<{
    form: ReactForm<TOptions>
    children?: ReactNode
  }>
  useFormContext: () => ReactForm<TOptions>
}

export interface FormContextHelper {
  create<TOptions extends AnyFormOptions | FormOptionsApi<unknown>>(
    options: TOptions,
  ): FormContextData<TOptions>
}
