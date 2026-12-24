# Phase 18 — Release readiness

## Assessment

**PARTIAL — local software checks passed, while external-service and physical-device verification remains outstanding.** The production build and browser regressions passed. The live GitHub request and Redis read were blocked by outbound network access. Redis persistence writes and OnePlus 15R haptics were intentionally skipped at the user's direction.

## Verified

- TypeScript, direct ESLint, repository lint, and production build exited successfully.
- The browser regression checked 14 route attempts, desktop interactions, Android/iOS emulation guards, reduced motion, resume download, and browser history. API results in this suite were fixtures.
- The no-console full smoke assertion was rerun with only visitor POSTs intercepted: it failed on nine calendar HTTP 503 resource errors, with zero uncaught page errors. This is an external-service limitation in this environment, not a clean no-console pass.
- Seven viewport widths had no detected horizontal overflow; six project cards remained in the archive.
- Axe reported zero violations over 28 route/theme scans. Color contrast stayed incomplete on 22 scans.
- The real GitHub integration safely rendered the unavailable state after the local production API received HTTP 503. Synthetic fixtures confirmed valid parser/rendering behavior and graceful rate-limit, 503, malformed, and abort handling.
- Visitor invalid-ID rejection and safe API error mapping were verified without any valid visitor write.

## Open limitations

1. **GitHub:** live contribution response remains unverified because outbound TLS access failed (`EACCES`). The API returned 503; no live contribution count or fresh upstream graph is claimed.
2. **Redis:** read-only GET returned 503. Duplicate-ID and new-ID persistence checks require a controlled staging database and authorized writes.
3. **Haptics:** the OnePlus 15R was not connected or tested. Browser vibration stubs establish no physical behavior. Physical iOS haptics are also untested.
4. **Accessibility:** axe color-contrast checks were incomplete on 22 scans, not passed.
5. **Build environment:** production build emitted a `metadataBase` warning and two nonfatal outbound fetch `EACCES` errors while still exiting 0.

## Local production run

The local production URL is **http://localhost:3000**.

From `X:\Personal_Portfolio` in PowerShell, after a successful build:

```powershell
pnpm start --port 3000
```

If rebuilding is needed first, run `pnpm build` and then `pnpm start --port 3000`. Stop the server with Ctrl+C. `localhost` refers to the computer running the server.

## Manual checks left for the user

- On a reachable deployment/environment with GitHub network access, load the activity page and verify the returned response and displayed period. Confirm the unavailable message still appears when the upstream is unavailable.
- Keep Redis checks read-only unless a dedicated staging database and explicit write plan are in place. For an authorized staging run only, reuse one fixed valid UUID twice (the second request should not increment), then use a different UUID (the count should increment once). Never use production for this test.
- On the OnePlus 15R, use Android Chrome from a secure context and follow `physical-device-haptics-report.md`. Verify preference persistence, disabled behavior, subtle single feedback, and no page-load vibration.
- Resolve the 22 incomplete contrast checks with manual inspection if a full accessibility sign-off is required.

## Change and evidence integrity

Phase 18 changed no application source, dependency manifest, lockfile, or `.env.local` value. No commit, push, or deploy was performed. Existing Phase 9–17 files were preserved. New reports and evidence live under `docs/phase-18/`.
