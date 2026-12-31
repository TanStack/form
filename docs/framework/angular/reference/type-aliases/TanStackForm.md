---
id: TanStackForm
title: TanStackForm
---

```ts
type TanStackForm<TOptions> = unknown extends TOptions ? FormApi<any, any, any> : TOptions extends FormOptions<infer TFormData, any, infer TValidators, infer TSubmitReturn, any, infer TSubmitMeta> ? FormApi<TFormData, GetSharedFormErrorTypes<TValidators, TSubmitReturn>, TSubmitMeta> : never;
```

Defined in: [types.public.ts:39](https://github.com/TanStack/form/blob/main/packages/angular-form/src/types.public.ts#L39)

A type helper for forms passed to Angular components or utility functions.

Use `TanStackForm` without a type argument to accept any form from
`injectForm`.

## Type Parameters

### TOptions

`TOptions` *extends* `AnyFormOptions` = `any`

The type of the form options. Pass `typeof options`
to infer field names and value types from the options returned by
`formOptions`.

## Example

```ts
const options = formOptions({ defaultValues: { name: '' } })

type MyForm = TanStackForm<typeof options>

@Component({
  selector: 'app-greeting',
  imports: [TanStackField],
  template: `
    <ng-container [tanstackField]="form()" name="name" #field="field">
      <p>Hello, {{ field.api.value.trim() || 'guest' }}!</p>
    </ng-container>
  `,
})
export class Greeting {
  form = input.required<MyForm>()
}
```
