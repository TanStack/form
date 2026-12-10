# TanStack Form skill spec

The first batch covers shared form configuration and validation in `@tanstack/form-core`. Every adapter can use this guidance through its form options and core dependency. React's public examples provide the current usage patterns. The second batch adds six React-specific workflows in `@tanstack/react-form`. The form-group batch adds multi-step validation and submission. The splitting batch adds typed section props and reusable field controls. The listener batch adds framework-agnostic form and field side effects in form-core.

## Domains and skill inventory

| Domain             | Skill                  | Type      | Coverage                                                                                           |
| ------------------ | ---------------------- | --------- | -------------------------------------------------------------------------------------------------- |
| Form configuration | `form-options`         | core      | Inline versus shared options, inferred defaults, schema helpers, typed submission metadata.        |
| Validation         | `schema-validation`    | core      | Standard Schema providers, issue routing, transforms, parsed submission output.                    |
| Validation         | `validation`           | core      | Interaction and submission timing, predicates, async checks, errors, watches, submission metadata. |
| Form side effects  | `listeners`            | core      | Dependent updates, event scope, watches, debounce, async cancellation, submission metadata.        |
| Form configuration | `async-initial-values` | framework | Async defaults, touched edits, refetch policies, record changes, reset.                            |
| React composition  | `app-forms`            | framework | Registered field/form controls, injected props, value matching, shared defaults, error inference.  |
| React composition  | `splitting-forms`      | framework | Typed form props, value-specific field controls, shared options, one parent form instance.         |
| React composition  | `form-context`         | framework | Typed providers and hooks, shared error types, nearest owner, explicit subscriptions.              |
| React fields       | `arrays`               | framework | Array-valued controls, row fields, structural methods, stable keys, meta subscriptions.            |
| React composition  | `field-groups`         | framework | Virtual field contracts, bindings, watched paths, composition, registered controls.                |
| React rendering    | `subscriptions`        | framework | Subscribe and useSelector, atom shapes, snapshot reads, component scope.                           |
| React composition  | `form-groups`          | framework | Multi-step navigation, scoped submission, relative paths, complete validation after step unmount.  |

The four core skills ship under `packages/form-core/skills/<name>/SKILL.md`; React skills ship under `packages/react-form/skills/<name>/SKILL.md`. Provider details live in `schema-validation/references/schema-providers.md`. The skills link to each other only when another task becomes relevant; none requires loading the full batch.

## Consequential decisions

- Keep the first batch in form-core, as requested. Examples export configuration without framework hooks or JSX. Consumers retain their adapter and can import shared helpers from its public package.
- Target the checked-out v2.0.0-alpha.3 API. Use ordered validator arrays with `run`, rather than v1 event-keyed validator objects.
- Use `formOptions` for extracted options and the schema helpers when schema input types should determine values. Both schema helpers retain runtime identity and require separate validator registration.
- Do not supply explicit generic arguments to form creation or options helpers. Type application defaults or use schema helpers to guide inference. Application data types and supported form utility types remain appropriate.
- Keep React hook error inference in `app-forms` and shared `ReactForm` error contracts in `splitting-forms`; `form-context` links to that contract. Shared options can accept a submission handler later; descendants must narrow errors or share the handler when they need its inferred error type.
- Concrete form and group error arrays fall back to `ValidationIssue[]` when no error type is inferred for that scope. Specific inferred errors keep their custom properties. Explain the form fallback in `app-forms` and the group fallback in `form-groups`.
- Keep application behavior defaults in `app-forms` through `defaultOptions.forms`, `.fields`, and `.formGroups`. Omitted local options inherit defaults. Explicit `undefined` clears listener and invalid-submit defaults with bare values or `replaceDefault`; it inherits with `defaultFirst`, `localFirst`, and `errorVisibility`. Listener arrays and invalid-submit callbacks support replacement or ordered composition; error boundaries and validators remain local. Other adapters use the shared core resolver, but their hook workflows remain unassessed.
- Prefer explicit typed props when splitting one large React form. When present, always define `defaultValues`, `validators`, and `onSubmitMeta` in the shared options used to derive `ReactForm`; other options can be shared or defined where the form is created. Local options can override shared defaults with loaded values of the same shape. Context is a less type-safe alternative because TypeScript cannot check which compatible provider surrounds a typed hook. Use field groups for sections reused across different parent shapes and paths.
- Field and form-group names have type `string`, including on concrete APIs. Creation still checks paths and infers values. Keep that distinction in `splitting-forms`. Group fields created through `group.Field` or `group.ArrayField` use relative validator watches, while validator reads through `formApi` or `fieldApi.form` use full root paths and preserve the root form's types. Keep that distinction in `form-groups`.
- Keep metadata defaults and inference in `form-options`, metadata-dependent validation in `validation`, listener event narrowing in `listeners`, and explicit group-to-parent forwarding in `form-groups`. Omission or `undefined` selects the current parent form default; other type-compatible arguments override it for one attempt. Metadata is captured before listeners and validation, and non-submit events receive `undefined`. Shared application callbacks receive unknown metadata. Preserve typed metadata in shared options used for props and context.
- Keep `listeners` framework-agnostic with core-only `formOptions` examples. Explain field options without hooks or templates. Retain default composition in `app-forms`, validation scheduling in `validation`, and rendered React state in `subscriptions`; these skills route side effects to the new core skill. Listener promises do not delay validation or submission. Automatic change and blur notifications stop at form groups. Unmount cancellation requires an explicit field unmount trigger or application lifecycle handling for form listeners.
- Preserve incomplete input types with `looseSchema`. Obtain parsed or transformed values from submission `validatorOutputs`.
- Use the existing schema provider. Zod, Valibot, and ArkType are direct runners in the public example; Effect uses `S.standardSchemaV1`.
- Keep scheduling independent from visibility. Use submission attempts and interaction state for predicates. Use `bailIfInvalid` for checks that depend on earlier validation succeeding. Predicate callback counts and validation-state ordering are unspecified.
- Keep validator and listener array lengths constant. Validators must not modify form values. Abort signals support cancellation and early exits.
- Ship skills with the owning npm package. Optional GitHub installer and native plugin distribution remain unselected. No publication is part of this batch.

## Failure modes and relationships

The domain map records the source and remedy for each assessed failure:

| Skill               | Failure modes                                                                                                                                                         |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `form-options`      | Supplying library-managed generics; assuming schema helpers validate; losing value or metadata inference in shared options.                                           |
| `schema-validation` | Expecting transforms in editable values; returning parsed data without `createOutput`.                                                                                |
| `validation`        | Using v1 configuration; confusing triggers, submission, and visibility; reading metadata without checking the event or optional context.                              |
| `listeners`         | Confusing watched context with the event source; awaiting listener work through submission; assuming unmount cancellation or parent form notifications across groups. |
| `app-forms`         | Treating explicit undefined like omission for replacement defaults; sharing validators or error boundaries as hook defaults.                                          |
| `splitting-forms`   | Creating a separate form; erasing field types; expecting concrete errors from `ReactFormField`; omitting shared `onSubmitMeta`.                                       |
| `form-context`      | Assuming shared form errors have only the validators' custom properties when a submission handler can be supplied later.                                              |

Editable input and parsed output have different types and lifetimes. The options and schema skills explain that boundary together. Validation timing and error visibility are separate policies, so the schema skill routes scheduling questions to the validation skill.

## Representative tasks and existing checks

Reuse the existing checks. This batch changes guidance and packaging, so it does not add runtime tests that duplicate established behavior.

| Task                                                               | Observable success                                                                                                                           | Existing check                                                                                                                    |
| ------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Share options while allowing schema unions and incomplete defaults | Adapter callbacks retain value and output types; invalid strict defaults fail type checks.                                                   | Core `FormApi/formOptions.public.test-d.ts`; React `public/shared-form/WithValidators.test-d.tsx`.                                |
| Validate a schema and save transformed data                        | Output types differ from editable input; invalid values block submission, including values from an unmounted wizard step.                    | React `public/form-options/ValidatorOutputs.test-d.tsx`; `public/submission-handling/group-submission.spec.tsx`.                  |
| Configure validation and delayed error visibility                  | Mount errors and pending validation are visible when configured; hidden errors block submission and become visible after an attempt.         | React `public/validation-execution/mount-validation.spec.tsx`; `public/error-visibility/error-visibility.spec.tsx`.               |
| Select a typed action for form or group submission                 | Defaults and overrides reach the attempt's callbacks, validators, and listeners; interaction events carry no metadata.                       | React `public/submission-handling/SubmitMetadata*.test-d.tsx`, `submit-metadata.spec.tsx`, and `submit-metadata-events.spec.tsx`. |
| Clear a dependent selection and debounce draft saves               | Country changes clear city; city edits remain; superseded or reset saves cannot apply completion effects; submission proceeds independently. | Disposable checks of the exact core skill examples through the React public API.                                                  |

Compile all TypeScript skill examples against the public core entry point and installed schema providers. Run Intent structural validation and maintainer checks separately from runtime and type checks. Record the actual outcomes below after execution.

## Discovery prompts for consumer evaluation

Keep task success and observed skill loading as separate results. These prompts define cases; they are not recorded activation evidence.

| Skill               | Should load                                                                                                                        | Adjacent task that should not load it                     |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| `form-options`      | “Share the signup configuration across two TanStack forms. The account type can be personal or business, and age starts empty.”    | “Style this React form's submit button.”                  |
| `schema-validation` | “Use our existing Valibot schema with TanStack Form and submit its parsed result.”                                                 | “Design a database schema for account storage.”           |
| `validation`        | “Validate this TanStack form on blur and after the first submit, debounce the username lookup, and hide errors until interaction.” | “Replace this React input with a different UI component.” |
| `listeners`         | “Clear the selected city when country changes, and debounce draft saving in our TanStack form.”                                    | “Show a live character count beside this input.”          |

## Remaining work

- The six React workflows are covered by the second batch, and the form-group batch covers scoped wizard validation and submission. Shared listeners now have a framework-agnostic core skill. Other adapter workflows and server integrations remain unassessed. Shared array mechanics may justify later core guidance; the React batch owns the rendering workflow.
- The first consumer evaluation passed one positive task per skill, as recorded below. Adjacent negative activation tasks, repeated prompts, other agents or models, and a without-skill comparison remain unmeasured. These are possible follow-up evaluations.

## Coverage and batch history

### Field and group type review — 2026-12-10

- Reviewed `types-refactor-perf` at `f6ede09e22ea92568c5db5b5ec74c34d52f34884` against local `alpha` at `af564954317f44ec35a94159107ce89f4ef82383`. Branch configuration and the checkout reflog establish that base; its merge base is the same commit. The working tree was clean before this review.
- Clarified string field and group names with checked creation paths in `splitting-forms`. Clarified root form reads and relative watches for group field validators in `form-groups`, including the full-path alternative through `form.Field`. Updated the domain map and synchronized the source tree. Package ownership, prerequisites, and the remaining gap for other adapter workflows stay unchanged.
- Added source mappings for the shared form-type extraction helpers, field and group name contracts, group owner and error inference, reusable field inference, schema output restrictions, and group path conversion. The existing inference-first options, listener, array, subscription, context, and default-option guidance remains accurate.
- Verification: core and React builds pass with publint, and both package type checks pass. All 80 focused browser checks pass across normal and Strict Mode for group validator owners, array subscriptions, group submission, and submission metadata. Intent validates all 12 skills and their supported examples; aggregate validation reports a missing `tanstack-intent` keyword at the private repository root.
- Transpiling all 72 changed TypeScript source files with comments removed produces identical JavaScript to the base. Inspection of the two changed Svelte components finds only type changes. Other adapter suites, server integration runtime checks, full cancellation/default-option runtime suites, and fresh consumer discovery were not run. Intent's supported-example checks do not establish runtime behavior or complete strict compilation of partial snippets.

### Submission metadata review — 2026-12-09

- Reviewed `submit-meta` at `85013513db2a5c11819936e59fcae85ceaf4bfa9` against local `form-type-rework` at `657360f95390fd2d3c9d9bf741ac6fb24622d04e`. Local branch configuration and creation history establish that comparison. The review covers the two metadata commits and these guidance edits.
- Added metadata defaults, inference, and attempt overrides to `form-options`; conditional checks and event narrowing to `validation`; parent defaults and explicit final-submission forwarding to `form-groups`; shared metadata contracts to `splitting-forms` and `form-context`; and unknown metadata in application defaults to `app-forms`. The domain map records these tasks and failure modes. Skill ownership and prerequisites remain unchanged.
- Added mappings for metadata capture, event contexts, adapter creation and annotation types, and public metadata cases. Inspected all seven adapters' metadata contracts and the server integration signatures. Transpiling the 70 existing changed adapter TypeScript files produces unchanged JavaScript; the new Angular helper contains only types. The two changed Svelte component files also contain only type changes. No adapter-specific workflow or standalone listener skill was added.
- Verification: core and React package type checks pass. The 30 focused metadata browser checks pass across normal and Strict Mode, covering defaults, overrides, async capture, invalid submission, overlapping attempts, both subfield rendering APIs, watching listeners, and non-submit events. The two new TypeScript snippets and a disposable shared-props/context/group-forwarding example compile through public source entry points under the repository's compiler defaults. Disposable examples are under `/tmp/submit-meta-intent-examples/`.
- Other adapter type suites and runtime suites, server integration execution, and fresh consumer discovery were not run. Existing consumer observations remain historical evidence. An exploratory source check with `exactOptionalPropertyTypes` enabled reports internal optional-property errors; that override is outside the repository's compiler defaults and is not a passing check from this review.

### Initial shared-core batch — 2026-11-27

- Scope: the three tasks selected in the conversation, owned by form-core and usable from every adapter.
- Evidence: source revision `f8e2ce4aa3c0dd36e251892825b7e25a912cc628`, package version `2.0.0-alpha.3`, installed Intent `0.5.6`.
- Reviewed examples: React basic, simple, Standard Schema, basic form splitting, booking schema options, and server-action schema options. Core public types and React public tests resolve behavioral details.
- Added the three skills, their source mappings, provider reference, and this cumulative planning record.
- Structural checks: Intent validated all three skills, including the provider reference. All 12 TypeScript examples compiled against the public core entry point and the installed Zod, Valibot, ArkType, and Effect providers.
- Type checks: `pnpm --dir packages/form-core test:types --pretty false` and the corresponding React command passed.
- Runtime checks: the focused React public suites for form options, error visibility, validation execution, and group submission passed all 58 tests across normal and Strict Mode runs.
- Packaging: the core build and publint passed. A local package archive contains all three skills and the provider reference. Intent lists the three skills from that archive in a disposable consumer layout where core is a transitive dependency and its skill source is permitted.
- Source review and `maintainer check` complete the mechanical handoff. They record this evidence; they do not establish fresh consumer agent success. Agent selection and task execution remain unverified.

### Clarify inference mistakes — 2026-11-27

- Maintainer feedback: explicitly identify patterns agents should avoid, particularly generic arguments on APIs designed for inference.
- Added a focused Common mistakes section to `form-options`, pairing each mistake with its cause and supported alternative. Added an example with typed application defaults and inferred callbacks.
- Preserved the boundary between library-managed call generics and application or utility types. The domain map records the additional failure mode; skill identities and source mappings in the tree remain accurate.
- Verification: all 13 TypeScript examples compiled, including the new typed-defaults example. Intent structural validation passed. No library behavior changed, so the existing runtime and type test results above remain the source evidence. Fresh consumer agent behavior remains unverified.

### First consumer evaluation — 2026-11-27

- Setup: three fresh subagents with no authoring conversation, one per task. Each received a plain developer task, a disposable consumer project, the packed core package, the matching built React adapter, and the installed Intent runner. Task instructions limited access to that consumer and its installed dependencies. The grader, expected solutions, other consumers, and author repository were excluded from the task context. No model override was supplied.
- The projects permit `@tanstack/form-core` as an Intent source, with React Form as the direct dependency. Agents selected skills from `intent list`; the prompt did not identify a skill to load. The runner recorded successful `load` commands.
- Grader controls: known-good solutions passed the type checks and eight browser checks. Deliberately incorrect defaults failed the type grader. Omitting schema registration and submitting raw values, and enabling unconditional undebounced remote validation, failed all eight browser checks. The grader remained unchanged for consumer grading.

| Consumer task                                                                                    | Observed skill loads                | Result                                                                                                                                                                                |
| ------------------------------------------------------------------------------------------------ | ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Share signup options with two plans, string interests, and numeric or empty age                  | `form-options`                      | Typed defaults and inferred API generics. The adapter consumer retained exact value types and rejected invalid field values.                                                          |
| Validate person input and save parsed values without changing editable strings                   | `schema-validation`, `form-options` | Invalid submission exposed field errors. Valid submission saved a trimmed name and numeric age while preserving input strings.                                                        |
| Configure conditional username checks, visibility, debouncing, and cancellable availability work | `validation`, `form-options`        | Local errors blocked submission without a remote lookup. Blur and changes after submission triggered the expected availability checks, with interaction debounce and an abort signal. |

- All three agents' own TypeScript checks passed. The separate consumer type grader passed. Four runtime scenarios passed in both normal and Strict Mode, for eight passing browser checks. Manual inspection found no explicit library-managed call generics or `any` casts in the solutions.
- The evaluated skill hashes matched the working tree. Guidance changes were unnecessary. The domain map resolves the assessed positive-task gap and records broader evaluation as remaining work. Skill identities, prerequisites, and source mappings in the tree remain accurate without changes.
- Temporary prompts, source fixtures, grading code, solution diffs, command traces, skill hashes, and `results.json` are under `/tmp/tanstack-form-intent-evaluation/`. They are disposable evaluation artifacts, not a permanent test suite.
- Scope: one observed positive attempt per task with normal Intent bootstrap instructions. Adjacent negative activation prompts and a without-skill baseline were not run, so these results do not measure broader activation accuracy or improvement over unaided agents.

### React workflow batch — 2026-11-27

- Scope: the six React tasks agreed in the conversation. Context remains separate from app forms because sharing a concrete form and registering reusable controls are independently useful tasks. Field groups cover reusable mapped fields; scoped form-group validation and submission remain future work.
- Evidence: source revision `161624f8048a5ec91e895ef8282644d3c101b218`, package version `2.0.0-alpha.3`, installed Intent `0.5.6`.
- Every entry point has a complete example and no required skill dependency (`requires: []`). Core options and validation are conditional handoffs through their package-qualified Intent identities. React skills link to each other only when their task needs that guidance. No reference files or bundled scripts are needed.
- Keep data fetching in the existing server-state layer. Updated defaults preserve touched values; switching records needs a keyed editor or deliberate reset. Do not prescribe reset on every refetch.
- Register v2 controls through `getFormHookHelpers`, `fieldComponent`, and `formComponent`. Use the existing app hook, retain component inference, and use its `appFormOptions` and `defineAppFieldGroup` when those types matter.
- Typed context helpers share one runtime form context. The nearest compatible owner supplies the form; a typed context is not a separate runtime channel and does not subscribe snapshot reads.
- Use regular fields for whole-array controls and `ArrayField` for item fields. Keep stable item keys and indexed field paths. Structural methods retain item field state; array metadata requires its own subscription.
- Field-group atoms contain typed virtual values directly. Their `Subscribe` selectors receive parent form state with unknown values. Watches and field methods use virtual paths inside the section.
- Preserve the existing package-only distribution. The React package allowlist now includes the six skill directories. No documentation generation, dependency installation, publication, staging, or commits are part of this batch.
- Verification: Intent structural validation passed all six skills; all eight TypeScript/TSX examples compiled against the packed public React API; React type checks passed; 64 relevant public browser tests passed across normal and Strict Mode. The local archive includes all six skills and their relative links resolve in the installed layout.
- Consumer task checks reuse the repository's Vitest Browser Mode setup in disposable projects, following the first batch's evaluation approach instead of adding library regression tests for guidance-only changes.

Representative React tasks and source checks:

| Skill                       | Observable result                                                                                                                    | Existing evidence                                                                                                   |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------- |
| `async-initial-values`      | Loaded defaults fill untouched fields; edits survive refresh; a new record gets fresh values.                                        | Async defaults guide, query integration example, touched-state public cases.                                        |
| `app-forms`                 | Registered fields preserve value types and each prepared control uses its owning form.                                               | Public field-components and form-components runtime and type cases.                                                 |
| `form-context`              | Typed descendants share the right form and subscribed previews update.                                                               | Public context types and factory; disposable consumer runtime and type checks.                                      |
| `app-forms`, `form-context` | Concrete forms infer validator and submit errors; shared props allow handlers supplied later and require safe custom-property reads. | Public `validation-errors/CustomFormErrors.test-d.tsx` and `submit-return.test-d.tsx`; core `validation.test-d.ts`. |
| `arrays`                    | Rows retain values and field state when moved or removed; meta output updates.                                                       | Core array method cases and React array-field-subscriptions cases.                                                  |
| `field-groups`              | One section works across value shapes and watches the mapped dependency.                                                             | Public field-group cases and reusable range examples.                                                               |
| `subscriptions`             | Repeated edits update previews and derived output through the right source shape.                                                    | Public Subscribe source, migration guide, array subscription cases.                                                 |

Discovery cases retained for this batch:

| Skill                  | Should load                                                                                                         | Adjacent task that should not load it                                |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| `async-initial-values` | “Load the selected customer's data into this React editor, keep edits during refresh, and switch customers safely.” | “Add a required-name validator to this already populated form.”      |
| `app-forms`            | “Share our text inputs and reset controls across React TanStack forms.”                                             | “Pass this one form to an extracted section component.”              |
| `form-context`         | “Let deeply nested React components access the same typed form without threading it through props.”                 | “Create a reusable range section for several unrelated form shapes.” |
| `arrays`               | “Add, remove, and reorder editable people rows while keeping the right values attached.”                            | “Add spacing between existing form fields.”                          |
| `field-groups`         | “Reuse this date-range section when each form stores start and end at different paths.”                             | “Submit just the current wizard step.”                               |
| `subscriptions`        | “The input changes but its name-length preview stays stale after another edit.”                                     | “Choose when the username availability check should run.”            |

Positive combined tasks loaded two, two, and four skills, respectively, as shown in the observed-load table below. Adjacent negative activation prompts, independent repetitions, and a without-skill comparison remain unmeasured unless explicitly recorded below.

React fresh-consumer evaluation:

- Three fresh subagents received only a plain developer task, the isolated project, installed public packages, and the normal Intent list/load entry point. The authoring conversation, repository, sibling consumers, reference solutions, and grader were excluded from their task context. No model override was supplied.
- The packed React adapter includes all six skills; core skills are available through its dependency. Intent lists and loads both permitted packages. Command traces record the successful skill loads below.
- Controls: reference solutions passed the separate type grader and all 14 browser checks. Deliberately incorrect record switching, snapshot reads, reset control, array meta subscription, and watched paths caused 12 of those checks to fail; the two unaffected row-operation checks still passed. The grader was not changed for consumer grading.

| Consumer task                                                   | Observed loads                                                     | Result                                                                                                                             |
| --------------------------------------------------------------- | ------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| Async record editor and derived preview                         | React `async-initial-values`, `subscriptions`                      | Untouched values refresh, local edits remain, switching records creates fresh values, repeated edits update the preview.           |
| Shared registered controls and typed descendant access          | React `app-forms`, `form-context`                                  | String-only injected controls retain props and value types; descendants share the correct form; each reset affects its own editor. |
| Reusable range sections in editable rows and another form shape | React `field-groups`, `arrays`, `subscriptions`; core `validation` | Row operations preserve edited values; virtual previews and array meta react; watched validation maps correctly for both shapes.   |

- All three consumers' TypeScript checks passed. The separate type grader passed, including seven expected rejection cases for component props, field value types, context paths/providers, and bindings. All 14 browser checks passed in normal and Strict Mode. Inspection found no explicit library-managed call generics or `any` casts in the solutions.
- The recorded hashes describe the React evaluation package originally stored under `/tmp/tanstack-react-intent-evaluation/`, before the app-forms example changed from `errorBoundary` to `errorVisibility`. The revised example's type and browser checks are recorded separately below; no fresh-consumer result is recorded for that revision.
- Prompts, starter contracts, protected grading code, reference solutions, negative-control logs, solution diffs, successful-load traces, package archive, skill hashes, and `results.json` are under `/tmp/tanstack-react-intent-evaluation/`. They are disposable evaluation artifacts.
- This verifies one positive combined task per consumer, covering all six React skills. Negative activation cases, repetitions, and a without-skill baseline remain unmeasured; these observations do not establish broader discovery accuracy or improvement over unaided agents.
- Validator compatibility: the generic skill-creator checker rejects Intent's `sources` and `requires` frontmatter extensions. The installed Intent validator is authoritative for this package format and passes all six skills without warnings.

### App-form default example — 2026-11-27

- Maintainer feedback: use `errorVisibility` as the representative application default. The app-forms example now sets `defaultFormOptions.errorVisibility` to show field errors after blur or a submission attempt, with a reminder that hidden errors still block submission.
- This replaces the example's `errorBoundary` setting; it changes skill guidance without changing library behavior. Skill identity, task coverage, source mappings, and prerequisites remain accurate in the domain map and tree.
- The earlier consumer evaluation remains evidence for registered controls and form ownership. It did not exercise this default policy. The revised example is checked separately against the public API and existing visibility tests.
- Verification: the revised example type-checks against the public React entry point; all 10 focused default-option and error-visibility browser checks pass across normal and Strict Mode; Intent validates the six React skills.

### Form-group wizard skill — 2026-11-27

- Scope: `@tanstack/react-form#form-groups` covers multi-step forms, step validation and submission, retained values during navigation, relative error paths, and final validation after earlier steps unmount. This completes the dedicated form-group workflow previously listed as future work.
- Evidence: source revision `161624f8048a5ec91e895ef8282644d3c101b218`, package version `2.0.0-alpha.3`, installed Intent `0.5.6`. Sources include the multi-step wizard, public group API and components, group submission checks, and full-path group field fixture.
- Keep one parent form mounted. Advance only from the group's validated `onSubmit`. The last step awaits parent submission, and only the parent callback saves the complete form. Reuse the step schemas in a complete parent validator because parent submission excludes group validators and earlier field validators disappear on unmount.
- Keep `field-groups` for reusable virtual bindings and `form-groups` for scoped submission. The new skill is self-contained with `requires: []`; schema providers, advanced validation, subscriptions, registered controls, and reusable sections are conditional handoffs.
- Package-only distribution continues. No library behavior, generated documentation, repository dependency changes, publication, staging, or commits are part of this batch.
- Representative task: build a two-step checkout with independent validation, Back navigation, retained edits, and final validation of a value changed after its step unmounts. Should load: “Build a checkout wizard that validates each page before Next and saves all pages at the end.” Adjacent should not load: “Reuse this address section at different paths in several forms.”
- Verification: Intent validates all seven React skills; the exact published example and adapted checkout fixture compile against the packed public API. Core and React builds pass, including publint. All 56 focused public group-submission and group-event browser checks pass across normal and Strict Mode.
- The disposable reference checkout passes eight browser checks: invalid steps block advancement, later invalid steps do not block Next, Back retains edits, a changed value from an unmounted step blocks final saving, and asynchronous saving receives both addresses once. Removing the complete parent validator makes the unmounted-step case fail in both modes. The initial reference run exposed errors inside the input label changing its accessible name; the skill now renders errors outside the label, and all eight checks pass.
- One fresh consumer received only the task, installed public packages, and normal Intent discovery. It selected `@tanstack/react-form#form-groups` and `@tanstack/form-core#validation`, implemented the wizard without library casts or explicit library-managed call generics, and passed its TypeScript check and all eight unchanged browser checks. It reloaded the final skill after the accessibility correction and confirmed its existing implementation already used separate labels and errors.
- The final local package archive contains the new skill. Its relative React links resolve in the installed layout. The domain map records coverage, failure modes, relationships, and the consumer result; the tree records package ownership, sources, purpose, and no prerequisites.
- Task prompts, reference and incorrect solutions, protected checks, consumer implementation, discovery cases, and package archive are under `/tmp/tanstack-form-groups-evaluation/`. This is one positive consumer attempt. Negative discovery cases, repeated attempts, and a without-skill comparison remain unmeasured.
- Validator compatibility remains unchanged: skill-creator's generic checker rejects Intent's `sources` and `requires` extensions. Intent's installed validator supports this format and passes without warnings.

### Source and example review — 2026-11-27

- Evidence: source revision `75a9c6a78631a0841b3ff0c05ac1f6a49cef26e9`, package version `2.0.0-alpha.3`, installed Intent `0.5.6`, and the current skill edits.
- Validation guidance now allows omitted `triggers` for submission-only validators at form, field, and form-group scope, including reusable validator policies. `skipOnSubmit` remains independent. The domain map reflects optional interaction triggers; tree identities, sources, prerequisites, and package placement remain accurate without changes. The optional-property fix in `looseSchema` restores the behavior already described by the form-options skill.
- The async editor keeps loaded data and local edits visible when a background refresh fails. The reusable range example uses time inputs for normalized time values, keeps error messages outside the End label so its accessible name stays stable, and explicitly returns `undefined` on successful validation.
- Verification: both package type checks pass. All 10 examples in the five reviewed skills type-check against the public source entry points. The existing public suites for submission-only validation, group submission, touched defaults, and field groups pass 54 browser checks. Four disposable checks of the published examples pass in normal and Strict Mode, for eight more checks. The range check failed before the label correction and passed afterward.
- The earlier consumer results remain historical evidence. This review corrects the recorded React skill-load counts and distinguishes the evaluated package hashes from later edits. The old disposable evaluation projects are no longer present, and no fresh consumer discovery or task evaluation was run for this revision. The current checks verify the examples directly.

### Split large React forms — 2026-12-01

- Scope: `@tanstack/react-form#splitting-forms` teaches typed section props with `ReactFormType<typeof options>`, value-specific controls with `FieldWithValue<T>`, and one parent form instance. No component registry is required. Existing app hooks retain their `appFormOptions` and registered components.
- Evidence: source revision `da61b04f34cebba9eb4687f47a53fef67818e1c6`, package version `2.0.0-alpha.3`, installed Intent `0.5.6`, the splitting guide and example, public form and field types, and shared-form/error type cases.
- Maintainer decision: prefer typed props when extracting sections. Both splitting and context skills explain that context cannot check provider compatibility at each consumer. Context, app forms, and field groups route ordinary component extraction to the new skill. Existing skill purposes remain unchanged.
- The new skill owns the shared `ReactFormType` error contract previously explained in context; context links to it and retains the warning about handlers supplied later. `FieldWithValue` preserves the value while erasing specific field names, errors, and owning form types.
- The domain map adds tasks, failure modes, the props/context tradeoff, and conditional handoffs. The tree registers the React-owned skill with no prerequisites; package-only distribution continues.
- Representative task: split a profile editor into identity/address sections and a shared text control, retain one parent submission/reset, preserve a parent-added submission handler, and reject incompatible paths and value types.
- Discovery cases: should load for “This React TanStack Form component has grown too large; move the identity and address fields into smaller components and reuse the text inputs.” Adjacent should not load for “Reuse this date range section across forms with different field paths” or “Validate each checkout page before Next and save everything at the end.”
- Verification: all eight React skills pass Intent validation. Core and React builds pass with publint, and the React package type check passes. The four exact skill example files compile against the packed public API. A separate type-only example confirms that an incompatible section prop is rejected while a mismatched context provider/consumer can compile.
- The reference task passes the protected type grader, including six expected rejection cases, and four browser checks across normal and Strict Mode. A section that creates its own form fails all four browser checks; replacing the text control's value contract with `AnyFieldApi` fails two of the type grader's rejection checks. No library runtime code or regression tests changed.
- One fresh consumer received only the developer task, an isolated project, installed public packages, and the normal Intent catalog/load entry point. It loaded `@tanstack/react-form#splitting-forms`, implemented typed props without casts or explicit generic arguments on form creation/options helpers, and passed its own type check, the unchanged protected type grader, and all four browser checks. The packed skill hashes match the final guidance. This is one positive attempt; adjacent negative discovery prompts, repetitions, and a without-skill comparison remain unmeasured.
- Task, starter, reference and incorrect solutions, protected checks, discovery prompts, successful-load trace, package archives, and results are under `/tmp/tanstack-splitting-forms-evaluation/`. They follow the earlier disposable evaluation layout. The package archive includes the new skill, and changed skills' relative links resolve in the installed layout.

### Shared default options review — 2026-12-03

- Compared `default-opts` at `83321559b` with local `alpha` at `fef67fde6e4242283507a12e6e47768655cc1d8a`. The branch replaces the three hook default properties with scoped `defaultOptions`, changes explicit `undefined` to inherit defaults, removes shared field error boundaries, and adds listener and invalid-submit callback composition.
- Expanded `app-forms` with supported scopes, replacement and composition rules, and the distinction between listener array order and asynchronous completion. Added source mappings for the shared resolver, its form/field/group callers, React forwarding, and public option cases. The domain map records the affected task and failure modes; the tree retains React ownership and no prerequisites.
- The maintainer confirmed these skills were not released or used before the current defaults configuration. Describe the current configuration directly, without migration instructions or mistakes about the preceding option names.
- Async initial values and typed form splitting remain accurate: the React form constructor changes its default-options type, while touched-default updates, shared form types, and registered component inference keep their existing contracts. Other adapters forward the same shared defaults; no adapter-specific guidance or runtime verification was added.
- Verification: the core build and publint pass; core and React type checks pass. The exact published app-form example compiles through the public React source entry point. Disposable type checks confirm unknown shared values, inferred local values, and rejection of shared validators and error boundaries.
- All 36 existing focused React browser checks pass across normal and Strict Mode. Ten additional disposable public checks pass for all three composition modes, sequential invalid-submit callbacks and rejection, bare-default inheritance with explicit `undefined`, and field/array-field defaults for group subfields rendered through either API. The review includes the branch's corrected `localFirst` callback order. Check sources are preserved under `/tmp/tanstack-intent-default-options-review/`; temporary repository fixtures were removed after verification.
- No fresh consumer discovery evaluation was run. Earlier consumer observations remain historical evidence; this review verifies the current example and behavior directly.

### Explicit undefined in default options — 2026-12-03

- Reviewed `default-opts` at `bb2fd557d` against local `alpha` at `fef67fde6e4242283507a12e6e47768655cc1d8a`. Explicit local `undefined` now clears listener and invalid-submit defaults with bare values or `replaceDefault`. Omission still inherits them; `defaultFirst`, `localFirst`, and `errorVisibility` still inherit for `undefined`. This supersedes the earlier review's inheritance rule and its disposable checks of that rule.
- The published `app-forms` prose already describes this behavior. Added mappings for the public form, field, and group option types and the permanent React composition fixtures, runtime cases, and explicit-undefined type case. Corrected the domain map and current decisions above. Skill ownership, task coverage, and prerequisites remain unchanged.
- Verification: core and React builds pass, including publint; both package type checks pass. The published app-form example and public explicit-undefined fixture compile against the rebuilt public declarations with `exactOptionalPropertyTypes` enabled. All 64 focused React default-option and composition browser checks pass across normal and Strict Mode, covering omission, explicit `undefined`, all composition modes, callback updates, group subfields rendered through either API, local boundaries, and visibility overrides.
- Sequential asynchronous callback execution and stopping after rejection were inspected in the shared resolver, but were not rerun in these synchronous-callback browser cases. Other adapter forwarding and the Solid reactive-props case were inspected; adapter-specific runtime checks and fresh consumer discovery evaluation were not run. The existing planning gap for other adapter workflows remains open.

### Shared listener batch — 2026-12-09

- Added `@tanstack/form-core#listeners` with framework-agnostic scope, core-only options examples, and no prerequisites. It covers dependent updates, watched-field ownership, event selection, debounce, asynchronous work, cancellation, and typed submission metadata.
- Retained application-hook default composition, validation policies, and rendered subscriptions in their existing skills. Added conditional handoffs, the form-effects domain, public behavior source mappings, package inclusion, representative tasks, and discovery prompts.
- Source inspection distinguishes group event boundaries, explicit field unmount triggers, and application-managed form exit cancellation. These boundaries constrain the guidance without changing library behavior.
- Verification: Intent validates all four core skills. The core build and publint pass, and the React package type check passes with the disposable public fixtures included. All three exact TypeScript examples compile against the packed public core declarations with no framework ambient types. The local archive includes the listener skill and its relative links resolve.
- All 50 focused React browser checks pass across normal and Strict Mode: 12 disposable example and listener checks plus 38 existing checks for field changes, group event boundaries, cross-group watches, and submission metadata. The disposable checks cover dependent-selection updates, repeated-edit debounce, superseded and reset save completion, submission proceeding without awaiting a listener, watched-field context, and explicit field-unmount cancellation. Checks, examples, and the local archive are preserved under `/tmp/tanstack-listeners-evaluation-4euwbU/`; temporary repository fixtures were removed afterward.
- The packed skill appears in the Intent catalog and loads in a disposable consumer with an explicit core source allowlist. This verifies packaging and CLI loading; fresh consumer agent discovery, task selection, and non-React adapter runtime evaluation remain unmeasured.
