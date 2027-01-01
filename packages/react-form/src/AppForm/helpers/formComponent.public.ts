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
export type FormComponentProps<TMetadata> = {
  readonly [formComponentSymbol]?: TMetadata
}

type GetProps<TComponent extends FunctionComponent<any>> =
  TComponent extends FunctionComponent<infer TProps> ? TProps : never

type StringProps<TComponent extends FunctionComponent<any>> = StringKeys<
  GetProps<TComponent>
>

// A symbol index signature alone doesn't mean the component was prepared.
type FormComponentMetadata<TProps> = symbol extends keyof TProps
  ? unknown
  : typeof formComponentSymbol extends keyof TProps
    ? NonNullable<TProps[typeof formComponentSymbol]>
    : unknown

type FormComponentContract<TComponent> =
  TComponent extends FunctionComponent<infer TProps>
    ? {
        form: FormComponentMetadata<TProps> extends { form: infer TForm }
          ? NonNullable<TForm>
          : unknown
        component: FormComponentMetadata<TProps> extends {
          key: infer TKey extends string
        }
          ? (
              props: OmitProps<TProps, TKey | typeof formComponentSymbol>,
            ) => ReactNode
          : TComponent extends ExoticComponent<any>
            ? (props: TProps) => ReactNode
            : TComponent
      }
    : never

type BoundFormComponent<TComponent> =
  TComponent extends ComponentNamespace<infer TTree>
    ? ComponentNamespace<BoundFormComponents<TTree>>
    : FormComponentContract<TComponent>['component']

export type BoundFormComponents<TComponents extends ReactComponentTree> = {
  [K in keyof TComponents as K extends symbol ? never : K]: BoundFormComponent<
    TComponents[K]
  >
}

type RegisteredForm<
  TFormComponents extends ReactComponentTree,
  TFieldComponents extends ReactComponentTree,
> = InferredFormApi<
  FormApi<any, any, any>,
  ReactFormComponentMap<
    BoundFormComponents<TFormComponents>,
    RegisteredFields<TFieldComponents>
  >
>

type CompatibleFormComponent<
  TComponent,
  TFormComponents extends ReactComponentTree,
  TFieldComponents extends ReactComponentTree,
> =
  TComponent extends ComponentNamespace<infer TTree>
    ? ComponentNamespace<
        CompatibleFormComponents<TTree, TFormComponents, TFieldComponents>
      >
    : RegisteredForm<
          TFormComponents,
          TFieldComponents
        > extends FormComponentContract<TComponent>['form']
      ? TComponent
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

// The default leaves direct calls to the original signature. React's memo
// and lazy infer props from the last signature, including the selected key.
type PreparedFormProps<
  TProps,
  TKey extends keyof TProps,
  TMarker,
> = TMarker extends typeof formComponentSymbol
  ? TProps & FormComponentProps<{ key: TKey; form: NonNullable<TProps[TKey]> }>
  : never

/**
 * A component prepared by `formComponent.create()`. Direct calls retain the
 * original props. When registered, the form supplies the selected prop.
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
 *   return (
 *     <>
 *       <Save owner={form} label="Save directly" />
 *       <form.Save label="Save through the form" />
 *     </>
 *   )
 * }
 * ```
 */
export type FormComponentRegistration<
  TComponent extends FunctionComponent<any>,
  TPropKey extends StringProps<TComponent>,
> = TComponent &
  (<TMarker extends typeof formComponentSymbol = never>(
    props: PreparedFormProps<GetProps<TComponent>, TPropKey, TMarker>,
  ) => ReturnType<TComponent>)

export interface CreateFormComponentOptions<
  TComponent extends FunctionComponent<any>,
  TPropKey extends StringProps<TComponent>,
> {
  component: TComponent
  replaceProperty: InjectableFormPropKey<GetProps<TComponent>, TPropKey>
}

/**
 * Prepares reusable components for registration with `createFormHook`.
 *
 * Obtain this helper from `getFormHookHelpers().formComponent`.
 */
export interface FormComponentHelper {
  /**
   * Selects the prop that the form supplies when you render a registered component.
   * The prop must accept any form values and errors, such as `TanStackForm`.
   *
   * When rendering the component directly, pass the selected prop.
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
