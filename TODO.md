# TODO - Fix CSP for local development

- [ ] Update `server.ts` CSP middleware to use a dev-friendly CSP when `NODE_ENV !== 'production'`.
  - Allow `ws:` and `wss:` in `connect-src` for Vite HMR.
  - Allow script execution needed by Vite/React refresh in dev (without fully disabling security).
  - Keep production CSP strict.

- [ ] Restart dev server.

- [ ] Run the application and verify landing page renders (no CSP blocking ws/HMR; React mounts).

- [ ] Summarize root cause + exact diff of modified lines.

