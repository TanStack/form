---
'@tanstack/svelte-form': patch
---

Bump `@tanstack/svelte-store` to `^0.12.4` so its selector subscriptions use `$state.raw` instead of deep `$state` proxies. This removes the `state_proxy_equality_mismatch` warnings emitted while typing into fields.
