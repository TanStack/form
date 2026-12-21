# TanStack Form + TanStack Start Example

The signup form calls `createStartForm({})` to get a `createStartSubmit` function for both native and hydrated submissions.
Without JavaScript, the route handles the POST and renders the result in the same request.
After hydration, the form validates locally and calls the same server function directly.

## Getting Started

From your terminal:

```sh
pnpm install
pnpm dev
```

This starts the TanStack Start app in development mode.

## Build

To build the app for production:

```sh
pnpm build
```
