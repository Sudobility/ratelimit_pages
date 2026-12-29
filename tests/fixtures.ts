/**
 * What `useRateLimits` returns, for the suites that render the real shared
 * components (`dashboard.test.tsx`, `phone.test.tsx`).
 */
import { vi } from 'vitest';
import type { RateLimitsDashboardLabels } from '../src';

export const networkClient = {
  get: vi.fn(),
  post: vi.fn(),
  put: vi.fn(),
  delete: vi.fn(),
  request: vi.fn(),
};

export const config = {
  currentUsage: { hourly: 50, daily: 950, monthly: 5000 },
  currentLimits: { hourly: 100, daily: 1000, monthly: null },
  currentEntitlement: 'pro',
  tiers: [
    {
      entitlement: 'free',
      displayName: 'Free',
      limits: { hourly: 10, daily: 100, monthly: 1000 },
    },
    {
      entitlement: 'pro',
      displayName: 'Pro',
      limits: { hourly: 100, daily: 1000, monthly: null },
    },
  ],
};

export const history = {
  periodType: 'day' as const,
  entries: [
    {
      periodStart: '2025-01-01T00:00:00Z',
      periodEnd: '2025-01-01T23:59:59Z',
      requestCount: 450,
      limit: 1000,
    },
    {
      periodStart: '2025-01-02T00:00:00Z',
      periodEnd: '2025-01-02T23:59:59Z',
      requestCount: 780,
      limit: 1000,
    },
  ],
};

export const hookState = (overrides: Record<string, unknown> = {}) => ({
  config,
  isLoadingConfig: false,
  history,
  isLoadingHistory: false,
  error: null,
  refreshConfig: vi.fn(),
  refreshHistory: vi.fn(),
  clearError: vi.fn(),
  reset: vi.fn(),
  ...overrides,
});

export const labels: RateLimitsDashboardLabels = {
  currentLimitsTab: 'Current Limits',
  usageHistoryTab: 'Usage History',
  limitsPage: {
    title: 'Rate Limits',
    loadingText: 'Loading rate limits...',
    errorText: 'Failed to load rate limits',
    retryText: 'Retry',
    usageTitle: 'Current Usage',
    tiersTitle: 'Plan Comparison',
    usedLabel: 'used',
    limitLabel: 'limit',
    unlimitedLabel: 'Unlimited',
    remainingLabel: 'remaining',
    hourlyLabel: 'Hourly',
    dailyLabel: 'Daily',
    monthlyLabel: 'Monthly',
    currentTierBadge: 'Current',
  },
  historyPage: {
    title: 'History',
    loadingText: 'Loading history...',
    errorText: 'Failed to load history',
    retryText: 'Retry',
    chartTitle: 'Requests over time',
    requestsLabel: 'Requests',
    limitLabel: 'Limit',
    noDataLabel: 'No data',
    hourlyTab: 'By hour',
    dailyTab: 'By day',
    monthlyTab: 'By month',
  },
};

/** recharts' ResponsiveContainer needs a ResizeObserver, which jsdom lacks. */
export function installResizeObserver() {
  if (!('ResizeObserver' in globalThis)) {
    (globalThis as Record<string, unknown>).ResizeObserver = class {
      observe() {}
      unobserve() {}
      disconnect() {}
    };
  }
}
