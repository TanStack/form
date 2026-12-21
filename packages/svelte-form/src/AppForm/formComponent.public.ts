import type { FormApi, ScopedErrorTypes } from '@tanstack/form-core'
import type { Component, ComponentProps } from 'svelte'
import type {
  SvelteComponentTree,
  SvelteFormComponentMap,
  SvelteFormComponents,
} from './componentMap.public.js'
import type { TanStackFormApi } from '../formApiTypes.public.js'
import type { ComponentExports, NotUnion, OmitProps } from '../utils.lib.js'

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

export interface CreateFormComponentOptions<
  TComponent extends Component<any>,
  TPropKey extends StringProps<TComponent>,
> {
  component: TComponent
  replaceProperty: InjectableFormPropKey<ComponentProps<TComponent>, TPropKey>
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
   * The prop must accept any form values and errors, such as `SvelteForm`.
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
   * ```svelte
   * <!-- ResetButton.svelte -->
   * <script lang="ts">
   *   import type { SvelteForm } from '@tanstack/svelte-form'
   *
   *   const { form }: { form: SvelteForm } = $props()
   * </script>
   *
   * <button type="button" onclick={() => form.reset()}>Reset</button>
   * ```
   *
   * ```ts
   * const { formComponent } = getFormHookHelpers()
   *
   * const ResetButton = formComponent.create({
   *   component: ResetButtonComponent,
   *   replaceProperty: 'form',
   * })
   *
   * const { useAppForm } = createFormHook({
   *   formComponents: { ResetButton },
   * })
   * // <form.ResetButton />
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
