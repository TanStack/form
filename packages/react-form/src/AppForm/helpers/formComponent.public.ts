import type { RegisteredFields } from './fieldComponent.lib'
import type { FormApi, ScopedErrorTypes } from '@tanstack/form-core'
import type { ExoticComponent, FunctionComponent, ReactNode } from 'react'
import type {
  ComponentNamespace,
  ReactComponentTree,
  ReactFormComponentMap,
} from '../componentMap.public'
import type { InferredFormApi } from '../../ReactForm/formApiTypes.public'
import type { OmitProps, StringKeys } from '../../utils.lib'

declare const formComponentSymbol: unique symbol

// Props keep this type-only requirement available through React.memo/lazy.
export type FormComponentProps<TForm> = {
  readonly [formComponentSymbol]?: TForm
}

type GetProps<TComponent extends FunctionComponent<any>> =
  TComponent extends FunctionComponent<infer TProps> ? TProps : never

type StringProps<TComponent extends FunctionComponent<any>> = StringKeys<
  GetProps<TComponent>
>

// A symbol index signature alone doesn't mean the component was prepared.
type InjectedForm<TProps> = symbol extends keyof TProps
  ? unknown
  : typeof formComponentSymbol extends keyof TProps
    ? TProps[typeof formComponentSymbol]
    : unknown

// Only symbol keys can match our marker. Avoid checking every native HTML prop.
type BoundFormPropKeys<TProps> =
  | (keyof TProps & (string | number))
  | Exclude<keyof TProps & symbol, typeof formComponentSymbol>

type BoundFormProps<TProps> = TProps extends unknown
  ? Pick<TProps, BoundFormPropKeys<TProps>>
  : never

type BoundFormComponent<TComponent> =
  TComponent extends ComponentNamespace<infer TTree>
    ? ComponentNamespace<BoundFormComponents<TTree>>
    : TComponent extends FunctionComponent<infer TProps>
      ? unknown extends InjectedForm<TProps>
        ? TComponent extends ExoticComponent<any>
          ? (props: TProps) => ReactNode
          : TComponent
        : (props: BoundFormProps<TProps>) => ReactNode
      : never

export type BoundFormComponents<TComponents extends ReactComponentTree> = {
  [K in keyof TComponents as K extends symbol ? never : K]: BoundFormComponent<
    TComponents[K]
  >
}

type AcceptsRegisteredForm<
  TForm,
  TFormComponents extends ReactComponentTree,
  TFieldComponents extends ReactComponentTree,
> =
  InferredFormApi<
    FormApi<any, any, any>,
    ReactFormComponentMap<
      BoundFormComponents<TFormComponents>,
      RegisteredFields<TFieldComponents>
    >
  > extends NonNullable<TForm>
    ? true
    : false

type CompatibleFormComponent<
  TComponent,
  TFormComponents extends ReactComponentTree,
  TFieldComponents extends ReactComponentTree,
> =
  TComponent extends ComponentNamespace<infer TTree>
    ? ComponentNamespace<
        CompatibleFormComponents<TTree, TFormComponents, TFieldComponents>
      >
    : TComponent extends FunctionComponent<infer TProps>
      ? unknown extends InjectedForm<TProps>
        ? TComponent
        : AcceptsRegisteredForm<
              InjectedForm<TProps>,
              TFormComponents,
              TFieldComponents
            > extends true
          ? TComponent
          : never
      : never

export type CompatibleFormComponents<
  TComponents,
  TFormComponents extends ReactComponentTree,
  TFieldComponents extends ReactComponentTree,
> = {
  [
    K in keyof TComponents as K extends symbol ? never : K
  ]: CompatibleFormComponent<TComponents[K], TFormComponents, TFieldComponents>
}

type AcceptsAnyForm<T> = unknown extends T
  ? false
  : [NonNullable<T>] extends [FormApi<unknown, infer TFormError, any>]
    ? ScopedErrorTypes extends TFormError
      ? true
      : false
    : false

type FormPropKey<TProp, TKey> =
  AcceptsAnyForm<TProp> extends true ? TKey & string : never

type FilteredFormProps<TProps> = {
  [K in keyof TProps]-?: FormPropKey<TProps[K], K>
}

type FormPropKeys<TProps> = unknown extends TProps
  ? StringKeys<TProps>
  : FilteredFormProps<TProps>[keyof TProps]

type FormPropKeyConstraint<
  TProps,
  TPropKey extends StringKeys<TProps>,
> = unknown extends TProps
  ? // Skip validation if unknown/any
    unknown
  : FormPropKey<TProps[TPropKey], TPropKey>

type InjectableFormPropKey<
  TProps,
  TPropKey extends StringKeys<TProps>,
> = TPropKey & FormPropKeyConstraint<TProps, TPropKey>

type RegisteredComponentProps<
  TComponent extends FunctionComponent<any>,
  TPropKey extends StringProps<TComponent>,
> = OmitProps<GetProps<TComponent>, TPropKey> &
  FormComponentProps<NonNullable<GetProps<TComponent>[TPropKey]>>

/**
 * A component prepared by `formComponent.create()` to receive a form API through a
 * selected prop.
 *
 * Register the component in `createFormHook`'s `formComponents` to expose it on
 * each form API. Callers supply the remaining props.
 *
 * @remarks
 * **Important:** Render the component as a registered form component, such as
 * `<form.Save />`, or inside one. Rendering outside that form context throws an
 * error, even if a form prop is supplied.
 *
 * @typeParam TComponent - Library-managed. Do not specify explicitly.
 * @typeParam TPropKey - Library-managed. Do not specify explicitly.
 *
 * @example
 * ```tsx
 * const { formComponent } = getFormHookHelpers()
 *
 * function SaveButton({ owner, label }: { owner: TanStackForm; label: string }) {
 *   return (
 *     <button type="button" onClick={() => void owner.handleSubmit()}>
 *       {label}
 *     </button>
 *   )
 * }
 *
 * const Save = formComponent.create({
 *   component: SaveButton,
 *   replaceProperty: 'owner',
 * })
 *
 * const { useAppForm } = createFormHook({
 *   fieldComponents: {},
 *   formComponents: { Save },
 * })
 *
 * function Profile() {
 *   const form = useAppForm({ defaultValues: { name: '' } })
 *   // The form supplies `owner`. Callers supply `label`.
 *   return <form.Save label="Save profile" />
 * }
 * ```
 */
export interface FormComponentRegistration<
  TComponent extends FunctionComponent<any>,
  TPropKey extends StringProps<TComponent>,
> extends FunctionComponent<RegisteredComponentProps<TComponent, TPropKey>> {}

export interface CreateFormComponentOptions<
  TComponent extends FunctionComponent<any>,
  TPropKey extends StringProps<TComponent>,
> {
  component: TComponent
  replaceProperty: InjectableFormPropKey<GetProps<TComponent>, TPropKey>
}

/**
 * Prepares reusable components to receive the form API from a registered form
 * component.
 *
 * Obtain this helper from `getFormHookHelpers().formComponent`.
 */
export interface FormComponentHelper {
  /**
   * Injects the nearest registered form component's form API into the selected prop.
   *
   * The prop must accept any form values and errors, such as `TanStackForm`.
   * Register the result in `createFormHook`'s `formComponents`.
   * Callers supply only the remaining props.
   *
   * @remarks
   * **Important:** Render the result as a registered form component or inside one.
   * Rendering outside that context throws an error.
   *
   * @typeParam TComponent - Library-managed. Do not specify explicitly.
   * @typeParam TPropKey - Library-managed. Do not specify explicitly.
   *
   * @example
   * ```tsx
   * function ResetButtonComponent({ form }: { form: TanStackForm }) {
   *   return <button type="button" onClick={() => form.reset()}>Reset</button>
   * }
   *
   * const { formComponent } = getFormHookHelpers()
   *
   * const ResetButton = formComponent.create({
   *   component: ResetButtonComponent,
   *   replaceProperty: 'form',
   * })
   *
   *
   * const { useAppForm } = createFormHook({
   *   fieldComponents: {},
   *   formComponents: {
   *     ResetButton
   *   },
   * })
   * ```
   */
  create<
    TComponent extends FunctionComponent<any>,
    // The default lets IDEs suggest autocompletes. Once the user picked a value,
    // it'll only evaluate that one. Lets us save lots of type instantiations.
    TPropKey extends StringProps<TComponent> = FormPropKeys<
      GetProps<TComponent>
    >,
  >(
    options: CreateFormComponentOptions<TComponent, TPropKey>,
  ): FormComponentRegistration<TComponent, TPropKey>
}
