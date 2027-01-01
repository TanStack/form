# Repository invariants

When developing TanStack Form, we make assumptions about how people use our APIs. We call these assumptions **invariants**. They let us simplify the implementation without having to account for every combination of operations the API allows.

When an assumption doesn't hold, the resulting behavior is unspecified. Even simplifying the implementation could break something that works today.

Sometimes we take precautions, such as emitting a warning or keeping a reference count. Those precautions don't change what we can assume.

## Type compatibility

**We assume users write explicit type annotations with public types.** A type's intended use determines what we keep compatible. An export alone doesn't tell us which of these three categories a type belongs to.

- **Internal types** help us implement the library. Users may occasionally see them in inference results. We can change them freely. Examples are `DeepKeysAndValues` or `Merge`.
- **Inferred types** must be exported so TypeScript can name them in declaration files it emits for consumers. We can change them freely, including the number and order of their type parameters. Examples include `InferredFormApi` and `DeepKeys`.
- **Public types** are the types we encourage users to write in their own code. We preserve compatibility for explicit uses of types such as `FormField` and `ReadonlyFormField`.

**Public types must follow semver**.

## Field ownership

A field has one set of options. If two components render the same field with different options, which component gets to decide how the field behaves?

**We assume each field node has a single consumer.** A form group itself consumes the field node at its path, so rendering a field at that same path would give the node a second consumer.

We keep a reference count to avoid tearing down a field while another consumer is still mounted. Even when both consumers supply identical options, we don't guarantee how many times validation runs on mount or in what order we apply option updates.

## Field names

When you build a field name from a numeric array index, JavaScript converts the index to a string without adding leading zeros. An index of `0` gives you `users[0].name`.

**We assume field paths use the format returned by `field.name`.** We can compare paths directly as strings without accounting for alternate spellings like `users[00].name`.

## Single property names

When you prepare a component, choose which prop the library will supply for all callers. Do not choose the prop at random. Each caller needs to know which other props to pass.

**We assume that the property name you configure has a single literal type.** For example, if the name has the type `'first' | 'second'`, TypeScript may let callers omit both props. The library supplies only one of them.

This assumption applies to the following settings:

- `replaceProperty` in `fieldComponent.create()`.
- `replaceProperty` in `formComponent.create()`.
- `fieldsPropName` in a field group's `bindComponent()`.

## Field lifetimes

Fields typically render as descendants of their form in the component tree. When the form unmounts, so do its fields. A form group sits between the form and its subfields, so the same reasoning applies to the group.

**We assume fields unmount with their form and subfields unmount with their group.** When a group unmounts, we don't have to account for a subfield that stays mounted and starts interacting directly with the form.

This assumption applies equally to subfields rendered through the form API and the group API. For a group named `foo`, we support both `<form.Field name="foo.bar">` and `<group.Field name="bar">` inside the group.

## Nested form groups

A form group intercepts events as they walk up from its subfields toward the form. We haven't found a use case that requires nesting one form group inside another.

**We assume form groups aren't nested.** That lets us handle an event at a single group without deciding how two groups should share responsibility for it.

## Validator and listener arrays

You can configure when a validator or listener runs. You can also return early from its callback. Adding and removing entries dynamically would give you another way to achieve the same result.

**We assume validator and listener arrays keep their initial lengths.** We use each entry's index as its identifier. Changing the callback or options at index `0` updates the existing entry. If you swap two entries, we don't have to move their state with them.

We warn when we detect a change in array length. Behavior after the change remains unspecified.

## Predicates and debounce callbacks

Predicates such as `when` answer questions like “Should this validator run?” A `triggerDebounceMs` callback tells us how long to wait. Both can read internal or external state, including values and metadata such as `value`, `submissionAttempts`, and `isTouched`.

**We assume these callbacks have no side effects.** For example, a predicate that calls `handleChange`, `handleBlur`, or `handleSubmit` would change the form state just by answering the question.

We can evaluate these callbacks whenever we need an answer. We make no guarantees about how often we call them or whether we avoid repeated work.

## Validators

A validator's job is to evaluate a value. Although validators have access to APIs that can change form values, **we assume validators leave form values unchanged**. We don't have to reconcile a validation result with a new value set by the validator itself.

## Validation ordering

If a predicate could count on seeing a particular validation result, we'd have to wait for that result before evaluating the predicate. That would make execution order part of the public API.

**We assume validator predicates don't depend on seeing validation results in a particular order.** We can manage that order internally and expose specific controls where they're useful. For example, `bailIfInvalid` lets you skip a validator when an earlier validator fails.

## State subscriptions

Subscribers observe state changes. Each subscriber is responsible for handling errors in its own callback.

**We assume subscription callbacks don't throw.** If a callback throws, recovery is unspecified. That includes whether other subscribers receive the update.

## Progressive enhancement

A form can submit natively before hydration and use `form.handleSubmit()` afterward. If both paths handled the same submission, their results could race.

**We assume each submission follows a single path, either native or hydrated.** On the hydrated path, the submit handler calls `event.preventDefault()` before `form.handleSubmit()` to prevent a native submission.

While a hydrated submission is pending, the form can keep receiving a previously applied `serverState` result. **We assume no new `serverState` result arrives during that time.** That way, we don't have to decide which of two competing results takes precedence.

# Framework Adapter invariants

## React field components

**We assume a component accessed through a field renders below the React field that supplied it.** For example, you can render `<parent.TextInput />` inside a child field. It still edits the parent. If you import `TextInput` and pass the field explicitly, you can render it anywhere.
