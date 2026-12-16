# TanStack Form + TanStack Start Example

The signup form uses `createStartSubmit` for both native and hydrated submissions.
Without JavaScript, the browser posts to the server function URL. The server saves the result in a short-lived cookie and redirects back to the form.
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
