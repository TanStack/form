import type { FormApi, ScopedErrorTypes } from '@tanstack/form-core'
import type { Component, ComponentProps } from 'svelte'
import type {
  SvelteComponentTree,
  SvelteFormComponentMap,
  SvelteFormComponents,
} from '../componentMap.public.js'
import type { TanStackFormApi } from '../../SvelteForm/formApiTypes.public.js'
import type { ComponentExports, NotUnion, OmitProps } from '../../utils.lib.js'

declare const formComponentSymbol: unique symbol

// Carries the form type a prepared component expects, so `createFormHook`
// can check it against the components it registers.
type FormComponentBrand<TForm> = {
  readonly [formComponentSymbol]: TForm
}

type StringKeys<T> = keyof T & string

type StringProps<TComponent extends Component<any>> = StringKeys<
  ComponentProps<TComponent>
>

type AcceptsRegisteredForm<
  TForm,
  TFormComponents extends SvelteFormComponents,
  TFieldComponents extends SvelteComponentTree,
> =
  TanStackFormApi<
    FormApi<any, any, any>,
    SvelteFormComponentMap<TFormComponents, TFieldComponents>
  > extends NonNullable<TForm>
    ? true
    : false

type CompatibleFormComponent<
  TComponent,
  TFormComponents extends SvelteFormComponents,
  TFieldComponents extends SvelteComponentTree,
> =
  TComponent extends FormComponentBrand<infer TForm>
    ? AcceptsRegisteredForm<
        TForm,
        TFormComponents,
        TFieldComponents
      > extends true
      ? TComponent
      : never
    : TComponent

/**
 * Checks whether the form that `createFormHook` provides meets the prop
 * requirements of each component prepared with `formComponent.create()`.
 *
 * If a form prop requires specific form or field components, register them
 * in the same hook. This check skips components you register directly.
 *
 * @typeParam TComponents - Library-managed. Do not specify explicitly.
 * @typeParam TFormComponents - Library-managed. Do not specify explicitly.
 * @typeParam TFieldComponents - Library-managed. Do not specify explicitly.
 */
export type CompatibleFormComponents<
  TComponents,
  TFormComponents extends SvelteFormComponents,
  TFieldComponents extends SvelteComponentTree,
> = {
  [K in keyof TComponents]: CompatibleFormComponent<
    TComponents[K],
    TFormComponents,
    TFieldComponents
  >
}

type AcceptsAnyForm<T> = unknown extends T
  ? false
  : // Null-only props, such as `form: null`, can't take a form.
    [NonNullable<T>] extends [never]
    ? false
    : [NonNullable<T>] extends [FormApi<infer TFormData, infer TFormError, any>]
      ? unknown extends TFormData
        ? ScopedErrorTypes extends TFormError
          ? true
          : false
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

// Keeps only the prop variants whose form prop accepts the injected form.
type PropsWithoutForm<
  TProps,
  TPropKey extends PropertyKey,
> = unknown extends TProps
  ? OmitProps<TProps, TPropKey>
  : TProps extends unknown
    ? AcceptsAnyForm<TProps[TPropKey & keyof TProps]> extends true
      ? Omit<TProps, TPropKey>
      : never
    : never

type InjectableFormPropKey<
  TProps,
  TPropKey extends StringKeys<TProps>,
> = TPropKey & FormPropKeyConstraint<TProps, TPropKey> & NotUnion<TPropKey>

/**
 * A Svelte component that gets its form from context. When you render it,
 * pass only the remaining props.
 *
 * @remarks
 * **Important:** Render the component through the form API, such as
 * `<form.Reset />`, or inside a registered form component. Rendering it
 * outside that context throws.
 *
 * @typeParam TComponent - Library-managed. Do not specify explicitly.
 * @typeParam TPropKey - Library-managed. Do not specify explicitly.
 */
export interface FormComponentRegistration<
  TComponent extends Component<any>,
  TPropKey extends StringProps<TComponent>,
>
  extends
    Component<
      PropsWithoutForm<ComponentProps<TComponent>, TPropKey>,
      ComponentExports<TComponent>
    >,
    FormComponentBrand<NonNullable<ComponentProps<TComponent>[TPropKey]>> {}

/**
 * Options for choosing which prop of a Svelte component receives the form.
 *
 * @typeParam TComponent - Library-managed. Do not specify explicitly.
 * @typeParam TPropKey - Library-managed. Do not specify explicitly.
 */
export interface CreateFormComponentOptions<
  TComponent extends Component<any>,
  TPropKey extends StringProps<TComponent>,
> {
  /** The Svelte component that receives the form. */
  component: TComponent
  /**
   * The name of the prop to fill with the current form. Omit this prop when
   * you render the prepared component.
   *
   * The prop must accept forms with any values and errors. Use `SvelteForm`
   * for a prop that can accept any form.
   */
  replaceProperty: InjectableFormPropKey<ComponentProps<TComponent>, TPropKey>
}

/**
 * Prepares Svelte components to receive the current form as a prop.
 *
 * Use `getFormHookHelpers().formComponent` to access this helper.
 */
export interface FormComponentHelper {
  /**
   * Returns a component that passes the current form to the prop named by
   * `replaceProperty`. You supply the remaining props when you render it.
   *
   * The prop must accept forms with any values and errors, as `SvelteForm`
   * does. If it requires specific form or field components, register them
   * in the same `createFormHook` call.
   *
   * @remarks
   * **Important:** Register the result in `formComponents` and render it
   * through the form API, or render it inside a registered form component.
   * The nearest registered form component provides the form. Rendering
   * without that context throws.
   *
   * @typeParam TComponent - Library-managed. Do not specify explicitly.
   * @typeParam TPropKey - Library-managed. Do not specify explicitly.
   *
   * @example
   * ```svelte
   * <script lang="ts">
   *   // ResetButton takes { form: SvelteForm, label: string }.
   *   const { formComponent } = getFormHookHelpers()
   *   const Reset = formComponent.create({
   *     component: ResetButton,
   *     replaceProperty: 'form',
   *   })
   *
   *   // Make Reset available on each form created by this hook.
   *   const { createAppForm } = createFormHook({ formComponents: { Reset } })
   *   const form = createAppForm(() => ({ defaultValues: { name: '' } }))
   * </script>
   *
   * <!-- Reset gets the form automatically. -->
   * <form.Reset label="Reset" />
   * ```
   */
  create<
    TComponent extends Component<any>,
    // The default lets IDEs suggest autocompletes. Once the user picked a value,
    // it'll only evaluate that one. Lets us save lots of type instantiations.
    TPropKey extends StringProps<TComponent> = FormPropKeys<
      ComponentProps<TComponent>
    >,
  >(
    options: CreateFormComponentOptions<TComponent, TPropKey>,
  ): FormComponentRegistration<TComponent, TPropKey>
}
