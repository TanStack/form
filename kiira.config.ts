import { defineConfig } from 'kiira-core'
import type { KiiraFixture } from 'kiira-core'

type WrapFixture = Extract<KiiraFixture, { type: 'wrap' }>

function createFixture({
  base,
  before,
  after = '',
}: {
  base?: WrapFixture
  before: string
  after?: string
}): WrapFixture {
  return {
    type: 'wrap',
    before: [base?.before, before].filter(Boolean).join('\n'),
    // Close this wrapper before closing the base fixture's wrapper.
    after: [after, base?.after].filter(Boolean).join('\n'),
  }
}

const react = createFixture({
  before: 'import * as React from "react"',
})

const preact = createFixture({
  before: `/** @jsxImportSource preact */
    import * as Preact from "preact"`,
})

// These existing pages still need Kiira-compatible snippets.
// To work on a page, remove its path here, then run:
// pnpm kiira check --entry docs/path/to/page.md
const blockedPages = [
  'docs/arrays.md',
  'docs/framework/angular/guides/debugging.md',
  'docs/framework/angular/guides/ui-libraries.md',
  'docs/framework/angular/guides/validation.md',
  'docs/framework/lit/guides/async-initial-values.md',
  'docs/framework/lit/guides/debugging.md',
  'docs/framework/lit/guides/ui-libraries.md',
  'docs/framework/lit/guides/validation.md',
  'docs/framework/preact/guides/async-initial-values.md',
  'docs/framework/preact/guides/debugging.md',
  'docs/framework/preact/guides/ui-libraries.md',
  'docs/framework/preact/guides/validation.md',
  'docs/framework/react/guides/async-initial-values.md',
  'docs/framework/react/guides/debugging.md',
  'docs/framework/react/guides/devtools.md',
  'docs/framework/react/guides/field-groups.md',
  'docs/framework/react/guides/ui-libraries.md',
  'docs/framework/react/guides/validation.md',
  'docs/framework/solid/guides/ui-libraries.md',
  'docs/framework/solid/guides/validation.md',
  'docs/framework/vue/guides/debugging.md',
  'docs/migrate-from-v1.md',
  'docs/philosophy.md',
  'docs/splitting-forms.md',
]

export default defineConfig({
  include: ['docs/**/*.{md,mdx}', 'README.md'],
  exclude: ['docs/**/reference/**', ...blockedPages],
  tsconfig: 'tsconfig.docs.json',
  overrides: [
    { include: ['docs/framework/solid/**'], jsxImportSource: 'solid-js' },
    { include: ['docs/framework/preact/**'], jsxImportSource: 'preact' },
    { include: ['docs/framework/vue/**'], jsxImportSource: 'vue' },
    {
      include: ['docs/framework/angular/**'],
      experimentalDecorators: true,
      useDefineForClassFields: false,
    },
  ],
  fixtures: {
    react,
    preact,
  },
})
