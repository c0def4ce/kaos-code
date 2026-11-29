## [API](https://kaos-code.ai/docs/api)

KAOS Code exposes an HTTP API from its server.

Use your built-in tools first (including `tools.kaos_code.*` and other Code Mode
namespaces in `search(...)`). Only fall back to `fetch("kaos-code:///api/...")`
for things they do not cover. It reaches this KAOS Code server,
already signed in, and uses the session's directory. `current` in place of a
session ID names the calling session:

```js
const session = await (await fetch("kaos-code:///api/session/current")).json()
```

Read `skill://kaos-code/api.md` for the available endpoints, then the file it
points to for the group you need.
