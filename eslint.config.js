// @ts-check

import { defineConfig } from 'eslint/config'

// @ts-ignore Needed due to moduleResolution Node vs Bundler
import { tanstackConfig } from '@tanstack/eslint-config'

export default defineConfig([
  ...tanstackConfig,
  {
    name: 'tanstack/temp',
    rules: {
      '@typescript-eslint/array-type': 'off',
      '@typescript-eslint/method-signature-style': 'off',
      '@typescript-eslint/naming-convention': 'off',
      '@typescript-eslint/no-unnecessary-type-assertion': 'off',
      '@typescript-eslint/no-unsafe-function-type': 'off',
      '@typescript-eslint/require-await': 'off',
      'no-async-promise-executor': 'off',
      'no-empty': 'off',
      'no-implicit-coercion': [
        'error',
        { boolean: true, number: false, string: false, allow: ['~'] },
      ],
      'no-multi-assign': 'error',
      'no-restricted-syntax': [
        'error',
        {
          selector: ':not(ExpressionStatement) > AssignmentExpression',
          message: 'Write assignments as separate statements.',
        },
        {
          selector: 'IfStatement > ExpressionStatement > AssignmentExpression',
          message: 'Wrap conditional assignments in braces.',
        },
        {
          selector: "UpdateExpression[operator='++'][prefix=true]",
          message:
            'Write counter++ on its own line. If you need the updated value, read counter on the next line.',
        },
        {
          selector: "Identifier[name='IsAny']",
          message:
            'Prefer unknown extends T. If any and unknown require different behavior, inline the exact any check.',
        },
        {
          selector:
            "ImportDeclaration[source.value='lucide-solid'][importKind!='type'] > ImportSpecifier[importKind!='type'][imported.name=/Icon$/]",
          message:
            "Import icons from 'lucide-solid/icons/{name}' instead of the 'lucide-solid' barrel.",
        },
      ],
    },
  },
])
