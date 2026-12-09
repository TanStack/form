import { expectTypeOf } from 'vitest'
import { z } from 'zod'
import { createValidator, createValidators, formOptions } from '../../src'
import type {
  FormValidatorClientContext,
  ValidatorOptions,
  ValidatorScope,
} from '../../src'

type Values = { title: string }
type Meta = { intent: 'save' | 'publish' }

const reusableOptions = {
  skipOnSubmit: ({ submitMeta }) => {
    expectTypeOf(submitMeta).toEqualTypeOf<Meta | undefined>()
    return submitMeta?.intent === 'save'
  },
} satisfies ValidatorOptions<Values, Values, 'change', ValidatorScope, Meta>
const withOptions = createValidator(reusableOptions)
const validator = withOptions(
  (context: FormValidatorClientContext<Values, 'submit' | 'change', Meta>) => {
    if (context.event === 'submit') {
      expectTypeOf<Pick<typeof context, 'submitMeta'>>().toEqualTypeOf<{
        submitMeta: Meta
      }>()
    } else {
      expectTypeOf(context.submitMeta).toBeUndefined()
    }
    return null
  },
)
const validators = createValidators([reusableOptions])(
  z.object({ title: z.string() }),
)
formOptions({
  defaultValues: { title: '' },
  submitMeta: { intent: 'save' } as Meta,
  validators: [validator, ...validators],
  onSubmit: ({ submitMeta }) => {
    expectTypeOf(submitMeta).toEqualTypeOf<Meta>()
  },
})
