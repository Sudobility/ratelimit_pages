# ratelimit_pages

> **Git policy — never auto-commit or auto-push.** Run `git commit`, `git push`,
> or publish only when the user explicitly asks in that turn. Stay on the
> current branch (`main`); do not create feature branches.

Rate limit pages for web and React Native apps from one source:
`RateLimitsPage` (usage per period + tier comparison), `RateLimitHistoryPage`
(usage-history chart with period tabs) and `RateLimitsDashboard` (the two
behind tabs). `README.md` shows how an app wires them. It is one package for
both platforms (plan `sudobility/plans/ui.md`, decision 20); there is no
`_rn` twin.

- **Import UI only from `@sudobility/ui/components` and
  `@sudobility/ui/components/ratelimit`**: no `react-dom`, `react-native`,
  `@sudobility/components(-rn)`, DOM element (`<div>`, `<p>`), `window` or
  `navigator` (eslint refuses them). The contract types
  (`ui/src/components/contract.ts`, `ui/src/components/ratelimit/contract.ts`)
  are what both platforms accept, so a typecheck here is the check for both.
  Need something the contract lacks? Add it to `@sudobility/components` and
  `@sudobility/components-rn`, regenerate the contract in `ui`, never a
  platform file here.
- Non-UI libraries stay: `@sudobility/ratelimit_client` (`useRateLimits`),
  `@sudobility/types` (`NetworkClient`, `RateLimitPeriodType`).
- Colors are the theme's semantic classes only (`text-foreground`,
  `border-border`, `bg-card`, …) or the components' `variant`/`color` props.
  Never a literal palette class or `colors.*` from `@sudobility/design`.
- Behavior that differs by device would be a branch on `UI_PLATFORM` in the
  same file; today the pages make none (`tests/phone.test.tsx` pins that).
- **Labels are required and exhaustive** (`Required<...Labels>`): no built-in
  strings; the host passes every field. No auth, router or i18n import.
- Pages render their own `Section` (`PageSection` in `src/pages/PageStates.tsx`):
  hosts must not wrap them in another. They do not scroll: on React Native put
  them in the screen's `ScrollView`.
- `token` is `FirebaseIdToken` = `string | null`; effects no-op when falsy.
- Before `@sudobility/ui` is published, test against the sibling working
  trees: build them, then from `~/projects`
  `ui/scripts/dev-sync.sh mail_box_components,mail_box_components_rn,ui ratelimit_pages`
  (again after any `bun install`, which drops the copies).
- Build is plain `tsc` (+ `scripts/fix-esm-imports.mjs`); styling is Tailwind
  class names the host compiles (NativeWind on React Native, which reads `src`
  through the `react-native` export condition).
- Tests are vitest in `tests/` (jsdom, web components). The shared `Tabs` are
  Radix on web: select a tab with `fireEvent.mouseDown(tab, { button: 0 })`,
  not `click`. `dashboard.test.tsx` and `phone.test.tsx` render the real
  shared components; the page suites mock `@sudobility/ui/components/ratelimit`
  to check the data mapping.

  bun run test:unit # vitest (never `bun test`)
  bun run verify # typecheck, lint, test:unit, build
