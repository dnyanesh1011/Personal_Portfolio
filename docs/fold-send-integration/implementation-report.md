# Fold Send integration report

## Result

Integrated the supplied React Bits Fold Send source into the existing contact form. The paper fold, flight, waiting, success and retry states remain in place. The implementation uses the already-installed `motion` package through `motion/react`; no dependency or lockfile changed.

## Files changed

- `src/app/contact/FoldSend.tsx` — typed adaptation of the supplied component source. It retains the paper plane SVG path morphs, timing, flight trail, success and retry states, duplicate-submit lock, cleanup, accessible status text and `useReducedMotion()` handling.
- `src/app/contact/FoldSend.css` — supplied component styling, including visible keyboard focus.
- `src/app/contact/ContactForm.tsx` — uses Fold Send as the form submit control while preserving the existing fields, native validation limits, email draft contents, recipient and direct email link.

No dependency manifest, lockfile, environment file, visitor service, or unrelated UI file was changed for this integration.

## Integration details

The button submits through the existing browser form. It checks native validity before starting; invalid pointer activation reports the browser’s field error and uses the existing warning haptic. Valid pointer activation uses the existing confirmation haptic. The haptic utility keeps keyboard activation silent. The component lock blocks repeated starts while folding, waiting, flying and showing its completion state.

The mailto URI is generated from `FormData` and assigned synchronously in the activation handler. This preserves the browser’s user-activation context. The animation’s completion label is **Draft requested** because a browser cannot confirm that a mail application opened or that a message was sent. Form values are not reset.

The component keeps the 192 × 44 px desktop control and the existing full-width mobile layout. Its visible surface now fills the responsive button at rest; the surface and button rectangles matched at all seven measured widths.

## Verification

The final production build, TypeScript, direct ESLint and repository lint passed. The contact-specific production browser run passed validation, mailto construction, haptic semantics, keyboard silence, reduced motion, axe and seven viewport checks. The broader existing fixture regression ran without service access; its unchanged assertion expects the confirmation haptic to be an array, while the current semantic implementation returns the existing scalar `16` ms pulse. That suite therefore remains failed on its stale assertion; details are in [quality-gates.md](quality-gates.md).

Evidence is indexed in [evidence/README.md](evidence/README.md).
