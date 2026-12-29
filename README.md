# @sudobility/ratelimit_pages

Rate limit pages for **web and React Native apps alike**: one source, built
only from `@sudobility/ui/components` and `@sudobility/ui/components/ratelimit`,
which resolve to `@sudobility/components` on web and
`@sudobility/components-rn` on React Native. Every color is one of the
theme's semantic classes, so the pages follow the app's theme and dark mode.

| Component              | Description                                                                                                                             |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `RateLimitsPage`       | Usage bars (hourly/daily/monthly, with reset times) and the tier comparison; auto-fetch, optional refresh interval, loading/error/retry |
| `RateLimitHistoryPage` | Usage-history chart with hourly/daily/monthly period tabs; keeps the last data on screen while the next period loads                    |
| `RateLimitsDashboard`  | The two pages behind `limits` / `history` tabs                                                                                          |

**Package**: published to GitHub Packages (`@sudobility` scope), ESM.

## Peers

`react`, `@sudobility/ui`, `@sudobility/ratelimit_client` (the `useRateLimits`
data hook) and `@sudobility/types`, plus what `@sudobility/ui/components`
needs on the platform: `@sudobility/components` and `@sudobility/design` on
web; `@sudobility/components-rn`, `react-native`, `react-native-svg` and
`nativewind` on React Native.

## Setup in a web app

1. Add the package to Tailwind's `content` so its classes are generated:

   ```js
   './node_modules/@sudobility/ratelimit_pages/dist/**/*.js',
   ```

2. Render the dashboard (it lays itself out in a `Section`; do not wrap it in
   another):

   ```tsx
   import { RateLimitsDashboard } from '@sudobility/ratelimit_pages';

   <RateLimitsDashboard
     networkClient={networkClient}
     baseUrl={baseUrl}
     token={token} // Firebase ID token, string | null
     entitySlug={entitySlug} // optional; else the user's personal entity
     labels={labels} // every string; see below
     onUpgradeClick={() => navigate('/dashboard/subscription')}
     upgradeButtonLabel={t('rateLimits.upgradeButton')}
     testMode={testMode}
   />;
   ```

## Setup in a React Native app

1. Add `'./node_modules/@sudobility/ratelimit_pages/{src,dist}/**/*.{js,ts,tsx}'`
   to Tailwind's `content` (NativeWind). Metro reads `src` through the
   `react-native` export condition.
2. Put the page in a scrolling screen; it does not scroll by itself:

   ```tsx
   <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 16 }}>
     <RateLimitsDashboard {...sameProps} />
   </ScrollView>
   ```

On React Native the usage-history chart shows a point's requests and limit when
the point is pressed (the web shows them on hover).

## Labels

Each component takes a `labels` object with every string provided
(`Required<...Labels>`); there are no built-in defaults. The dashboard nests
`limitsPage` and `historyPage` label objects. See `src/types.ts`.

## Props

All three share `networkClient`, `baseUrl`, `token`, optional `entitySlug`,
`className`, `testMode`, and the required `labels`. Besides:

- `RateLimitsPage`: `autoFetch` (default `true`), `refreshInterval` (ms, `0` = off), `onUpgradeClick`, `upgradeButtonLabel`
- `RateLimitHistoryPage`: `autoFetch`, `initialPeriodType`, `chartHeight`, `barColor`, `limitLineColor` (any CSS color; default the theme's primary / destructive), `showLimitLine`
- `RateLimitsDashboard`: `initialTab` (`'limits' | 'history'`), `chartHeight` (default `350`), `onUpgradeClick`, `upgradeButtonLabel`

Types: `FirebaseIdToken`, `RateLimitsPageLabels`, `RateLimitsPageProps`,
`HistoryPeriodType`, `RateLimitHistoryPageLabels`, `RateLimitHistoryPageProps`,
`RateLimitsDashboardTab`, `RateLimitsDashboardLabels`, `RateLimitsDashboardProps`.
`cn` is re-exported from `@sudobility/ui/components` for callers of 1.0.x.

## Development

```bash
bun run verify       # typecheck, lint, test:unit (vitest), build (tsc)
bun run test:unit    # vitest run
bun run format       # prettier
```

Before `@sudobility/ui` is published, build the sibling trees and run, from
`~/projects`:
`ui/scripts/dev-sync.sh mail_box_components,mail_box_components_rn,ui ratelimit_pages`.

Publishing is done by CI (`.github/workflows/ci-cd.yml`) on `main`/`develop`.

## License

BUSL-1.1
