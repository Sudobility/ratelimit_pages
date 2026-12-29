/**
 * The pages as React Native on iOS resolves them: `UI_PLATFORM` is 'ios'.
 * The components are the web ones (jsdom); what is checked is that the pages
 * make no platform choice of their own, so a phone gets the same content and
 * controls. The React Native components themselves are tested in
 * `@sudobility/components-rn` (`src/ratelimit/__tests__`), and the pages in
 * the RN apps' own tests.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';

vi.mock('@sudobility/ui', () => ({ UI_PLATFORM: 'ios' }));
vi.mock('@sudobility/ratelimit_client', () => ({ useRateLimits: vi.fn() }));

import { useRateLimits } from '@sudobility/ratelimit_client';
import { RateLimitHistoryPage, RateLimitsPage } from '../src';
import {
  hookState,
  installResizeObserver,
  labels,
  networkClient,
} from './fixtures';

beforeEach(() => {
  installResizeObserver();
  vi.mocked(useRateLimits).mockReturnValue(hookState() as never);
});

describe('RateLimitsPage on a phone', () => {
  it('shows every period, unlimited ones included, and the upgrade button', () => {
    const onUpgradeClick = vi.fn();
    render(
      <RateLimitsPage
        networkClient={networkClient as never}
        baseUrl='https://api.example.test'
        token='token'
        labels={labels.limitsPage}
        onUpgradeClick={onUpgradeClick}
        upgradeButtonLabel='Upgrade'
      />
    );
    expect(screen.getByText('50 used / 100 limit')).toBeInTheDocument();
    expect(screen.getByText('5,000 used (Unlimited)')).toBeInTheDocument();
    // The Pro tier's unlimited monthly limit in the table
    expect(screen.getAllByText('Unlimited').length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole('button', { name: 'Upgrade' }));
    expect(onUpgradeClick).toHaveBeenCalledTimes(1);
  });

  it('announces loading through the shared status', () => {
    vi.mocked(useRateLimits).mockReturnValue(
      hookState({ config: null, isLoadingConfig: true }) as never
    );
    render(
      <RateLimitsPage
        networkClient={networkClient as never}
        baseUrl='https://api.example.test'
        token='token'
        labels={labels.limitsPage}
      />
    );
    expect(screen.getByRole('status')).toHaveTextContent(
      'Loading rate limits...'
    );
  });
});

describe('RateLimitHistoryPage on a phone', () => {
  it('offers the three periods as tabs and keeps the chart', () => {
    render(
      <RateLimitHistoryPage
        networkClient={networkClient as never}
        baseUrl='https://api.example.test'
        token='token'
        labels={labels.historyPage}
      />
    );
    const tabs = within(screen.getByRole('tablist')).getAllByRole('tab');
    expect(tabs.map(t => t.textContent)).toEqual([
      'By hour',
      'By day',
      'By month',
    ]);
    expect(screen.getByRole('tabpanel')).toHaveTextContent(
      'Requests over time'
    );
  });
});
