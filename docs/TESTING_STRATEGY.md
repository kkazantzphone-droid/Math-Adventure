# Testing and quality strategy

Current Phase 3C and Phase 3 acceptance: **PASS — bounded synthetic scope**.
The owner's 2026-10-07 [observation](evidence/phase3c-closure/owner-observation.json)
reports current Chrome native 200% zoom, delivered Windows 11 / Chrome / Narrator
content and focus, and an actual externally disconnected-device restart with
synthetic persistence/reopen checks all PASS on the bound production surface.
[Closure evidence](PHASE_3_COMPLETION_REPORT.md) retains the precise limits.
Final closure requires this candidate's complete local/fresh, independent,
exact-head hosted and protected merge gates; actual final results and merge state
are recorded in PR #14. Unchanged V2 automatic_when_eligible applies to D52;
D51's owner_merge milestone is historical after merged PR #13. Owner-approved
UX, exact engine and conservative evidence scopes remain. No broader device,
WCAG, language, educational or real-child certification, release, deployment or
Phase 4 follows. Earlier checkpoint descriptions below retain historical scope.

D50's preserved [Phase 3C record](PHASE_3C_COMPLETION_REPORT.md) adds child UX regression
and installed Chrome/Edge review over the preserved D49 engine. Retain every
engine test and the original 36-case browser assertions; changing their entry to
the explicit developer view does not weaken their checks. New child cases cover
all eight direct answer contracts, no select/small checkbox/radio conventions,
no child diagnostics/technical profile labels, truth-preserving visual help,
geometry assessment exclusion, manual/Explore honesty, keyboard/focus/semantic
names and 320px/200% text/portrait/landscape. Retained source-bound full/fresh frozen verification
passes 1,249 tests/62 files and 32 governance fixtures. Each installed product
passes original36 plus child18; all 13 intended assertion mutations detect their
defects and restore exact sources/reports/artifacts. Independent rendered review
passes 16 family/product observations, 468 contrast checks, 32 reflow observations
and 16 manually inspected narrow images. Preserved privacy/integrity and bounded
contract/SSR review bind that source candidate; historical
1,188-test and 36-case observations certify the preserved engine only.
The existing `maxWorkers: 2` resource bound remains, without weakened assertions,
deadlines, enumeration, pins or lock. [Retained native matrix](evidence/phase3c-child-ux/native-matrix.json)
uses `NODE_ENV=test` and React's development renderer; the separate production
review binds its own production artifacts, without claiming bundle equality.
D51 records bounded owner child UX confirmation on 2026-10-07:
**PHASE 3C PLAYABLE SYNTHETIC LOOP + CHILD UX — ENGINEERING/OWNER PASS**.
The D51 documentation/evidence candidate required canonical and isolated fresh
gates and independent review before narrowed feature-PR publication. Both required
`verify (ubuntu-24.04)` and `verify (windows-2025)` had to be observed SUCCESS at the
exact PR head before that owner-merge handoff. The
[publication gates](evidence/phase3c-child-ux/owner-publication-gates.json) record
observed local/fresh verification and unchanged engineering proof inputs; the live
PR body recorded final head/tree and actual hosted run/job identities after publication.
Owner confirmation did not substitute for those gates. `owner_merge` applied to
that milestone; no automatic merge or full-stage publication followed from D51.
**FULL PHASE 3C DEVICE/AT CERTIFICATION — PENDING EXTERNAL EVIDENCE** retains
actual target device/browser/AT output and disconnected restart; DOM or emulation
cannot replace them. Owner review supplies no representative child research,
educational effectiveness, WCAG or native-language certification.

## Synthetic Phase 3B candidate

[Completion evidence](PHASE_3B_COMPLETION_REPORT.md) binds tests to the experimental
policy/catalog and exact source hashes. Focused classification/state histories,
independent finite geometry/quantity enumeration and independently authored
fairness traces exercise the pure engine; no normal child integration or learner
database is needed. The existing separate Phase 3A capability-gated entry exposes
only a fixed adaptation proof summary. Run these serially after source edits:

```powershell
corepack pnpm exec vitest run tests/unit/adaptation-state.test.ts tests/unit/adaptation-selection.test.ts tests/property/adaptation-catalog.test.ts tests/property/adaptation-independent.test.ts tests/unit/adaptation-containment-review.test.ts tests/unit/adaptation-developer-proof.test.ts
corepack pnpm exec node scripts/adaptation-mutations.mjs
corepack pnpm exec node scripts/adaptation-proof.mjs
```

Use the process-local cache/pinned tools in [development](DEVELOPMENT.md). The
browser proof uses a fresh installed Chrome or Edge context (`PHASE3_BROWSER`),
fixed synthetic fixtures, zero database opens and zero nonlocal requests. Mutation
proof requires a clean baseline, an intended assertion failure for all six defects,
and exact Buffer/SHA-256 restoration; parser/type/runtime failure alone cannot count.
Full canonical verification, isolated fresh frozen installation/verification,
audit, privacy/artifact/diff review and current-head required hosted checks remain
separate final gates. No trace is educational validation or native AT/device proof.

Merged D44 checkpoint 7 supplements unit contracts with actual production Chromium lifecycle proof at root and `/math-adventure/`: independently hashed complete caches, native offline plus a non-fabricating loopback transport gate, uncached failure, independent online context, two clients, waiting/unready/missing/new-client barriers, explicit recovery, withheld recovery preserving prior caches, failed essential install and cross-origin exclusion. Four meaningful assertion mutations were restored exactly. Recorded full/fresh/native/audit and five specialist gates belong in [Phase 1E evidence](PHASE_1E_COMPLETION_REPORT.md); they do not establish physical disconnection, process cold restart, installed PWA, AT or offline speech.

Status: Phase 1 and Phase 2 are complete and merged at owner-supplied closure baseline `93db59893b076925b1fdb5fadfa5abb9dfb274ac`. [Consolidated closure](PHASE_1_COMPLETION_REPORT.md) maps the exact merge sequence to frozen candidate-specific local/fresh/hosted/browser evidence. Autonomy governance and proof enablement are merged too. Production learner storage, adaptation, playable sessions, official locale packs and full accessibility assurance remain future stage obligations. Current readiness checks are distinct from inherited observations.

The current aggregate `corepack pnpm verify` gate checks formatting, ESLint, all four strict browser/domain/application/tooling TypeScript projects, Vitest unit/property tests and Vite production build. Unit tests cover prototype semantics and positive/negative browser, domain and application import/compiler fixtures. The original seeded property example checks test-only JSON string preservation and detects/replays a deliberately lossy mutation; it demonstrates the harness, not independent mathematical truth, seeded puzzle generation or learner progression. No production domain utility is created to justify this example.

OWNER/QC correction after the initial Phase 1A pass adds a DOM-positive compiler fixture and compiler-negative `process`/`Buffer`/`__dirname` fixture under browser options without Node ambient types. Browser lint probes reject `node:fs`, bare filesystem built-ins/subpaths, child-process imports, re-exports, dynamic/computed/template imports and import types; a React/DOM positive probe prevents blanket rejection. Negative fixtures remain test-only and excluded from ordinary project compilation. Existing pure-domain cases remain intact. Virtual lint probes disable type-aware rules only for virtual text; the actual production lint gate retains type checking across explicit projects.

The same correction requires programmatic one-document YAML verification and whole-application-graph comparison after pinned-manager regeneration with `pmOnFail: ignore`, then fresh frozen installation, before/after hash equality, audit and the complete gate. Corepack selects pnpm; pnpm self-switching is disabled for external consumer/security-tool compatibility. Hosted GitHub dependency graph/Dependabot validation remains unperformed. See the completion report for measured counts and results.

## Assurance layers

Phase 1C adds a reusable async atomic-record suite, mandatory nested-payload mutation probes, validated malformed/overflow cases, two-client races and profile deletion fences. An independent array/semantic-tuple model checks 1,000 fixed-seed sequences (up to 40 actions) and all 729 length-three sequences over nine primitives, comparing public states/receipts. Actual temporary revision/epoch/dedup defects must fail conformance, then be restored. Typed/runtime exposure rejection and strict synthetic-field checks provide bounded privacy regression evidence. At the Phase 1C handoff, all original Phase 1A/B tests remained unchanged; Phase 1V updates only the obsolete static-placeholder entry assertion and adds prototype checks. [The report](PHASE_1C_COMPLETION_REPORT.md) records counts and limits; no synthetic fake substitutes for future real transaction/device testing.

| Layer | Required cases | Independent evidence / gate |
| --- | --- | --- |
| Domain unit | Exact operations, constraints, graph, hint/result rules | Hand-derived expected values; zero/range/carry/borrow/malformed cases |
| Property-based | Bounds, solution existence/membership, duplicate choices, reproducibility, no unintended answer exposure | Independent small-domain enumerator/model plus failure seed/spec |
| Numeric boundary | Safe-integer intermediates, division zero, signed constraints, exact fractions/decimals later | Checked arithmetic/cross-multiplication; no floating epsilon for exact equality |
| Adaptive simulation | Cold start, limited evidence, skips/hints/replay, exploration, duplicate fingerprints, retention, hysteresis, time-away | Hand-scripted synthetic histories and expected reason/state, no production selector as sole oracle |
| Ports/integration | Atomic answer/evidence/reward commit, speech failure, parsing/locale, adapter errors | Fakes for contract logic plus real browser transaction tests |
| Persistence/recovery | Abort/crash/quota, blocked upgrades, future schema, revision conflicts, deletion and stale restore | Assert no partial state, data loss or resurrection; read-only recovery |
| PWA/update | Complete/partial cache, base path/scope, offline restart, active tabs, shell/schema compatibility/rollback | Real build served from root and subpath; actual disconnected device checks |
| E2E slice | Profile select -> task -> attempt/hint/replay -> save/restart -> language change -> offline | Synthetic fixture only; correct/incorrect/skip paths and audio-off |
| Localisation | Keys, typed args/plural/select, text expansion, formatting/parser grammar, exact locale/fallback | Native reviewed examples and mixed preference cases; no claims from key coverage alone |
| Accessibility | Keyboard/touch/focus/zoom/reflow, contrast/colour, drag alternative, semantics/live status/motion | axe subset plus manual specialist/users; evidence scopes reviewed |
| Privacy/security | Outbound requests, remote fonts/scripts, TTS, XSS/import bounds, secrets/real-data artifacts | Request inventory, content/dependency scans and independent review |
| Release/governance | Assets/license notices, reviewer sign-off, docs/ADR/version alignment | Maintainer checklist; blocked if required review missing |

Property cases include every generated task having a solution per an independent oracle, subtraction constrained nonnegative when specified, operands/results within the family's declared limits, choices unique by mathematical value, hints preserving truth, equivalent answers accepted only under the contract and different locales/replays/cosmetics leaving semantic truth unchanged. Intentionally accessible worked examples may expose a solution; they must be marked as such and excluded from independent evidence, not prohibited universally.

Proposed property-test budgets: deterministic regression seeds plus >=1,000 generated cases per family/check in PRs; larger bounded scheduled runs only after CI authorized. Counts are engineering starting points, not proofs. Use exhaustive enumeration when the small state space permits it. Save minimal synthetic counterexamples, including generator/RNG/content versions. Changing versions updates golden fixtures deliberately with review.

## Independent mathematical oracle

Do not rely only on generatePuzzle.expectedAnswer === validateAnswer(expectedAnswer). Production components can share the same defect. For addition/subtraction, hand-derived fixtures and a separate quantity-counting/exhaustive model verify bounded domains. For target construction, an independently written enumerator determines solution membership; for rationals, independently reviewed cross-products/proof fixtures check equivalence. Future geometry/logic need family-specific mathematical review.

Test that deliberately incorrect operations, inverted comparisons, invalid bounds and duplicate choices fail. Keep oracle implementation independently reviewed rather than copying the production helper with different names. Snapshot tests of UI are insufficient for truth.

First-class geometry/measurement tests use exact semantic attribute predicates, inclusive square/rectangle classification, orientation/scale invariance, composition conservation, perimeter length and area square-unit consistency, explicit approximate-measure tolerances and independent small-grid/unit-square enumeration. Rendering tests compare deterministic scene/DOM data and viewport mappings; responsive SVG cannot turn a square into a nonsquare or angle by stretching. Test keyboard/touch/drag alternatives, no motor-error penalty and accessible descriptions without answer leakage. Pixels/getBBox are never the sole mathematical oracle.

Power/root tests cover repeated multiplication equivalence, square-array area, inverse perfect-root relation, 0/nonzero exponent0, excluded0^0, unsupported exponent/radicand domains, safe integer intermediates and preflight BigInt/output/work bounds. Assert principal√16=4 differs from the solution set of x²=16; nonperfect roots cannot become silently rounded integers. Independent small-range multiplication/enumeration and hand-derived fixtures verify the production evaluator. Native MathML/typesetter tests cover superscripts/radicals, failure fallback, self-hosted assets, no untrusted TeX, zoom/assistive speech and semantic equivalence across locales.

## Adaptive and privacy scenarios

Script full-window secure evidence spanning representation/transfer/session coverage, small finite concepts that can attain Secure through legitimate variation/delayed retrieval, immediate/cosmetic repeats that must not promote, assisted success, semantic-answer exposure, frozen observation classification, staged revisit dates, screen-reader/read-aloud neutral supports, impossible/inaccessible tasks, and a curious ahead-exploration attempt that must not reduce prerequisite evidence. Assert no response time/age/sibling comparison contributes to selection. Fairness tests require a support/review block to yield to other choices; repetition caps and stop offers prevent endless work. Storage tests include expired-data exclusion on resume, non-identifying epoch rejection after full deletion, and old checkpoint expiry.

Use a synthetic learner with advanced arithmetic, Emerging geometry/measurement and Unseen powers/roots; support in one domain cannot lower or gate another except a declared concept prerequisite. Cross-domain arrays/squares/fractions-area tasks update only declared scopes, never every related tag. Number Lab large-number/power/root exposure must leave formal mastery unchanged, create no persistent exposure history and clear bounded session memory on profile/session change.

Network checks permit only declared same-origin installation/assets/update requests with no learner values; cached gameplay must work with network unavailable and no application gameplay fetch. Page request interception cannot prove OS voice privacy; use fixed synthetic speech plus actual disconnected device observation. Never upload child exports to diagnose failure.

## Current CI foundation and later assurance

The owner authorized `.github/workflows/ci.yml` for the Phase 1A foundation. It declares Linux and Windows runners, read-only repository permission, reviewed commit pins, a repository-local Corepack cache, frozen dependency installation and the local aggregate gate. Creating the file is not evidence of a remote CI run. D39/D40 record earlier bounded publication authority. The existing required `verify (ubuntu-24.04)` and `verify (windows-2025)` checks and least-privilege policy remain unchanged. V2 [merge eligibility](CODEX_OPERATING_MODEL.md) requires actual SUCCESS for both PR-specific contexts on the exact current head; queued/running/cancelled/skipped/neutral/timed-out, unavailable runners, push-only success and older-head success never substitute. V2 applies to earlier PRs. For new PRs after the owner's personal merge of D59, required exact-head PR CI is the sole project merge gate under the [D59 contract](CODEX_OPERATING_MODEL.md#new-prs-under-the-owners-d59-decision). A change expanding authority requires personal owner merge.

Later authorized components extend the pipeline with locale/schema/privacy/secret/license checks and browser adapter/PWA/E2E/axe tests. Keep least permissions; no secrets on fork code or privileged pull_request_target execution of contributed code. Static workflow review and local Linux/Windows coverage have separate limits documented in the Phase 1A report.

All required gates block merge: mathematical failures, type/import errors, locale completeness for official packs, privacy regressions, migration/data-integrity failures, known exploitable dependencies without reviewed mitigation, broken build/offline essentials and serious accessibility failures. Human math/education/language/security review also blocks relevant changes. Do not retry away reproducible failures or waive gates silently; any scoped temporary exception needs rationale, owner, expiry and tracked remediation. Child-safety/math/data-loss violations cannot be casually waived.

Phase 1A was limited to static-shell/harness tests; Phase 1B added domain foundations and Phase 1C bounded application ports/synthetic integrity tests. Owner-confirmed Phase 1V and bounded Phase 1D are complete; Phase 1E now supplies the independently proved merged production shell. Phase 2's bounded real-family proof and subsequent review are merged. Real persistence and learner behavior require the separately authorized Phase 3 stage plan. Educator/user, official-language and actual-device reviews retain their own scope; mocked speech, headless WebKit and automated accessibility scores cannot replace them.

## Phase 1V visual prototype and UAT reconciliation checks

Preserve the approved Phase 1C foundation and accepted Phase 1V behavior; its original reconciliation baseline was 17 files / 283 tests and final preserved baseline was 17 files / 323 tests. Test deterministic local transitions, badge/home/number/shape/exploration flows, explicit hints, supportive immediate retry, child-controlled Continue, recovery navigation and no-score exploration. The historical A/B/C candidate shared semantic fixtures/control order and rendered-tree equality; its evidence is frozen in the report. Current production uses the owner-selected Space baseline, and retired `variant` queries must not change it. Phase 1D now extends text/preferences independently without changing scripted outcomes. ReactDOM server markup checks verify structural semantics without a DOM simulation dependency and do not prove browser accessibility.

Independently review the fixed demonstration truths `3 + 2 = 5`, the square target, sixteen unit tiles in four rows/columns, `4 × 4 = 16`, `4² = 16` and principal `√16 = 4` without using the UI as its own oracle. Reproduce all Shapes choices, hints before/after choices, retry/success, Continue, Back and Home before diagnosis. Separate observed handler/state mechanics from presentation defects and unknown child-specific causes. Add regressions for a visible same-shape prompt, identical unlabeled square artwork/size, neutral accessible descriptions, hint placement/state/focus and ordered concrete-anchor-to-symbol linkage without scoring. Each selection must retain one array with identical cell coordinates beside its formula, with browser checks that the highlight is visible instead of offscreen. An initially empty guidance region avoids duplicate counting descriptions. Run useful shape-presentation/outcome mutations and restore exact bytes before final gates; retain historical wrong-answer/variant-confound sensitivity in the [report](PHASE_1V_COMPLETION_REPORT.md).

Recheck native buttons, headings, concise live feedback, focus, contrast, 44px-or-larger child targets, reduced motion, shape proportions, hint discoverability, 200% text and reflow at 320/375/768/1024+ CSS px in portrait/landscape. Scan Phase 1V source/build for application/domain leaks, saving, learner evidence, timing/telemetry, speech, remote assets and scope creep. Compare unchanged dependencies/one-document lockfile, production size/hash inventory and audit results; fresh frozen installation and verification remain required. **FINAL PASS — OWNER CONFIRMED** records the completed human gate under the [protocol](PHASE_1V_UAT_PROTOCOL.md), including Space, Shapes, Show me, Explore and the final sixteen-tile square with one top bracket labelled 4 before √16 = 4. The bounded founder-family input is not representative preference research, educational-effectiveness evidence, accessibility certification or ability evidence. Final owner acceptance cannot substitute for human/device accessibility evidence or complete engineering/local preservation gates.

## Phase 1D localisation/local-only speech ENGINEERING PASS checks

Check exact seven tags, three draft prototype-required schemas, four planned/incomplete manifests, stable message IDs/typed argument boundaries, safe number formatting without grouping, plural/select branches, missing-key failures and markup rejection. A claimed-complete el-GR/en-GB/de-DE draft cannot conceal a removed required message behind fallback. Planned-request display fallback retains requested/effective identities and status; planned speech supplies no fabricated phrase. Test absent/malformed/repeated aliases and independent exact ui/instruction/speech overrides, including Greek UI/English instructions/German number speech and changes to one role without mutating the others.

Test fixed semantic plans for every current number/shape instruction/hint, supportive feedback and multiplication/square/principal-root relationship. Independent expected wording/semantic values must not be generated by the production plan builder. √16 = 4 remains principal root and square side length, not all solutions to x² = 16; glyph pronunciation is not an oracle for mathematical meaning. No arbitrary learner text/answers/history or unsupported planned-locale phrases enter plans.

Deterministic fake service/capability tests cover ready/missing/loading/error, immediate empty enumeration, voiceschanged/refresh, exact region matching, remote/default rejection, defensive deduplication, completed/cancelled/unavailable/error/timeout outcomes, bounded watchdog, replacement and stale events, cancellation on context/locale/disable and no queue accumulation. Test that speech failure never changes correctness/navigation/success and unavailable capability leaves full visual interaction without a dead child control. localService cannot create tested-offline state; fakes are not device evidence.

For Phase 1D completion, remote-voice and coupled-language defects were temporarily applied, detected by assertions and restored exactly. The [Phase 1D report](PHASE_1D_COMPLETION_REPORT.md) preserves full/fresh frozen gates, audit/artifact/privacy review, independent review and bounded real-browser observations. Its local preservation `56ad5182ee3364174c1d335f1d7f90ef8f1cbd8d` is included in merged PR #4. No official pack, screen-reader certification, pronunciation-quality or offline voice claim follows. The former Phase 1E blocker remains frozen in [historical readiness](PHASE_1E_READINESS_REPORT.md); current shell completion is separately proved.

## Phase 2 real-family correctness and representation proof

Each of the three implemented families requires independent truth evidence beyond its own generator/validator agreement. Enumerate parameter tuples across every supported spec: addition has 36 maximum-spec tuples and 91 across maxima 0–5; quadrilateral has 1,152 maximum-spec transformed tuples and 1,792 across maxima 1–3; unit length has 32 maximum-spec tuples and 144 across maxima 1–8. These design counts include equivalent transformations/content and do not establish unique visual shapes. Independently join cardinal collections, inspect exact geometry via a separate oracle/hand fixtures, and count independent unit steps. The oracle must not import production truth helpers. Record exact executed exhaustive/property counts and seeds, including at least 1,000 generated cases per family where warranted, malformed input, bounds, solution existence and canonical replay.

Add hand-derived golden seed/spec tasks and reconstruction checks without changing Phase 1B RNG vectors. Locale, Space rendering and speech capability must not affect domain task identity. Test forged instance/answer/scope/hint/identity rejection, inclusive square/rectangle/parallelogram sets, rotation/scale/cyclic/winding invariance, exact length unit/dimension and unsupported behavior/version failures. Verify graph/catalog structure, no invented prerequisites or automatic evidence attribution and typed power/root readiness.

Temporarily mutate one meaningful relation per family, confirm assertion failures, restore exact source bytes/hashes and run the full/fresh gate afterward. Independent specialists must review math/oracles, architecture/replay, modality/accessibility and tests/mutations; the implementer cannot be the sole truth reviewer. The deliberate developer path requires successful/incorrect responses, hints/retry, same-seed replay, three draft locales, actual available/missing speech, keyboard/focus, 320px, 200% text and portrait/landscape. Missing actual-device capabilities stay explicit. SVG facts/HTML equivalents may support attribute classification or unit iteration, but cannot be counted as pure visual recognition or saved learner mastery. [Design](PHASE_2_FAMILY_PROOF.md) and the [original report](PHASE_2_COMPLETION_REPORT.md) preserve the initial proof. The [red-team report](PHASE_2_RED_TEAM_REPORT.md) adds complete actual-generator coverage of 2,027 supported-spec parameter tuples, an independent 6,561-quadrilateral small-grid predicate check, boundary attacks, mixed-language/status associations and three repaired accessibility findings. The original candidate's required hosted checks passed; the separately recorded repair revision passed isolated fresh verification and both required hosted checks. Final documentation preservation and any subsequent PR head require their own verification/hosted checks.

## Codex autonomy governance checks

D42 introduced sixteen developer-only engineering scenarios; V2 adds sixteen [merge-governance scenarios](../evals/codex-behavior/README.md). `corepack pnpm evals:validate` is part of `verify` and validates both suites. Focused tests exercise forbidden actions, wrong outcomes, publication order, stale head/base, unavailable/mocked/cancelled or push-only CI, external PR trust, unresolved reviews, candidate contamination, hidden Class C decisions, anti-self-escalation, races and ambiguous merge outcomes. The merge guard consumes supplied structured snapshots and performs no GitHub/network operation or protection enforcement. These synthetic contracts test the rubric/tooling, not actual model behavior, authentic GitHub facts or the truth of an opaque evidence reference. Self-authored examples and hypothetical completions must never be reported as observed repairs or gates.

Run focused validation with `corepack pnpm exec vitest run tests/unit/codex-behavior-evals.test.ts tests/unit/codex-behavior-merge.test.ts`. Independent governance/security review attacks stale evidence and documentation-only heads after source verification, final-state races, accidental phase authorization and hidden consequential decisions. Required mutation sensitivity must detect meaningful old-head-success, self-escalation, cancelled-success and external-origin defects by intended assertions, then restore exact original bytes before complete/fresh gates. Missing required evidence remains **BLOCKED — EVIDENCE UNAVAILABLE**; unresolved Class C remains **HUMAN DECISION REQUIRED** and neither is merge eligible.

Review consistency across AGENTS, the [operating model](CODEX_OPERATING_MODEL.md), accepted ADRs, register, roadmap, skills, templates and scenarios. Independent forward review uses prompts and raw facts without expected decisions. Governance-only acceptance includes unchanged production source/dependencies/lockfile, full/fresh gates, audit, links/privacy/diff review and byte-identical product output against the verified baseline; investigate any difference. V1 evidence stays in its [historical report](CODEX_AUTONOMY_V1_COMPLETION_REPORT.md); current findings, exact head/local/hosted observations and manual transition belong in the [V2 report](CODEX_AUTOMERGE_GOVERNANCE_REPORT.md). Historical phase reports remain frozen. After an eligible future merge, independently observe MERGED, record the squash SHA, verify main contains it and protection remains unchanged before reporting completion or continuing an already authorized dependent Goal.

## Phase 1B mathematical evidence

Independent test code under `tests/oracle/` imports no production math/RNG helper. Small safe-integer ranges compare exact BigInt results, powers compare repeated multiplication, roots enumerate square relations, rationals use cross-products and trial-divisor checks, and small graph cycles use an independent Warshall transitive-closure oracle. Seeded properties cover canonical values/DTOs, exact boundary behavior, decimal/rational consistency, replay key ordering, seed/state round-trips and graph invariants. Golden fixtures contain independently calculated RNG outputs and consumed states, including forced rejection. Temporary production mutations are restored before final gates. [The Phase 1B report](PHASE_1B_COMPLETION_REPORT.md) records actual case counts, mutation exits, reviews and limitations; synthetic contract fixtures are not playable content or a validated curriculum.
