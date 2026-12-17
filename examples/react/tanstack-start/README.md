# TanStack Form + TanStack Start Example

This signup form shows how to use one server function for both native and hydrated submissions. It validates the form without creating an account.

- Without JavaScript, the browser posts to the server function URL. The server saves the result in a short-lived cookie and redirects back to the form. The [route loader](src/routes/index.tsx) reads the result and passes it to the form as `serverState`.
- After hydration, the form validates locally and calls the same server function through `useFormSubmit`. The result goes directly to the form without a cookie or redirect.

## Try it locally

Run these commands from the example directory.

```sh
pnpm install
pnpm dev
```

Disable JavaScript and submit `admin` with a sample password such as `example123`. After the redirect, the form shows the reserved username error and keeps `admin` in the username field. The password field is empty because [`getValuesToRestore`](src/example/actions.ts) excludes the submitted password from the cookie.

The form configuration uses `iron-session` to protect the cookie.
