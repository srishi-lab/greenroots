# GreenRoots Phase 3 — AI output consistency

Changes in this phase:

- Enforced a strict, fail-closed plant-preference filter on the API and frontend. An unknown preference no longer silently falls back to Mixed Garden.
- Canonicalized plant names before accepting placement records.
- Removed placement records that refer to plants outside the final recommendation list.
- Rejected unsupported plant names in arrangement, care and safety text when they are not in the selected recommendation list.
- Added near-duplicate filtering across arrangement, care and safety sections to reduce repeated AI paragraphs.
- Replaced generic repeated recommendation reasons with plant-specific cautious explanations when the model gives boilerplate or duplicate reasons.
- Kept placements explicitly provisional when the model does not provide usable placement guidance.
- Typed the shared JSON retry helper against the provider-neutral AI interface.

Validation note:
- A complete TypeScript/build check could not be completed in this environment because dependency installation was interrupted and `node_modules` is incomplete. Run `npm ci` and `npx tsc --noEmit` in the project folder before treating this phase as fully verified.
- No `.env.local` or API credentials are included in this archive.

## Follow-up reliability improvements

- Added a separate constrained candidate-assessment pass when the first planning response returns no plants. It asks the configured AI provider to assess only the plants allowed by the selected preference; it does not hardcode a plant recommendation or bypass the preference filter.
- Tightened vision instructions to prohibit guessing season, clock time, soil condition, daily sunlight or property use from a single image.
- Filtered leaked JSON field labels and common unsupported photo inferences from user-facing observation arrays.
- Candidate assessment is best-effort: if the provider still cannot justify a candidate, the plan correctly remains empty.
