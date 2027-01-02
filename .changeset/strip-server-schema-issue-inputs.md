---
'@tanstack/form-core': patch
---

Strip raw Standard Schema issue metadata and input values from `createServerSubmit` validation results so only `message` and sanitized `path` keys reach the client.
