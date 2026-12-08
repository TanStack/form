import { test } from 'vitest'
import type {
  // @ts-expect-error Canonical field annotations use the FormField suffix.
  AngularField,
  // @ts-expect-error The inference type is now TanStackFieldApi.
  AngularFieldApi,
  // @ts-expect-error Use AngularForm instead.
  AngularFormType,
  // @ts-expect-error Use AngularForm instead.
  AnyAngularFormApi,
  // @ts-expect-error Use AngularFormField instead.
  FieldWithValue,
  // @ts-expect-error Angular has no adapter form inference alias.
  TanStackFormApi,
} from '../../../src/index'

test('removes obsolete annotation and inference exports', () => {})
