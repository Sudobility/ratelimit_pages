/**
 * The dashboard with the real shared components (`@sudobility/ui` resolving
 * to `@sudobility/components` on web): only the data hook is faked.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';

vi.mock('@sudobility/ratelimit_client', () => ({ useRateLimits: vi.fn() }));

import { useRateLimits } from '@sudobility/ratelimit_client';
import { RateLimitsDashboard } from '../src';
import {
  hookState,
  installResizeObserver,
  labels,
  networkClient,
} from './fixtures';

const selectTab = (tab: HTMLElement) =>
  fireEvent.mouseDown(tab, { button: 0, ctrlKey: false });

beforeEach(() => {
  installResizeObserver();
  vi.mocked(useRateLimits).mockReturnValue(hookState() as never);
});

function renderDashboard(onUpgradeClick = vi.fn()) {
  render(
    <RateLimitsDashboard
      networkClient={networkClient as never}
      baseUrl='https://api.example.test'
      token='token'
      entitySlug='acme'
      labels={labels}
      onUpgradeClick={onUpgradeClick}
      upgradeButtonLabel='Upgrade now'
    />
  );
  return onUpgradeClick;
}

describe('RateLimitsDashboard (web)', () => {
  it('shows usage and the tier comparison on the limits tab', () => {
    renderDashboard();
    expect(
      screen.getByRole('heading', { level: 2, name: 'Rate Limits' })
    ).toBeInTheDocument();
    expect(screen.getByText('Current Usage')).toBeInTheDocument();
    expect(screen.getByText('50 used / 100 limit')).toBeInTheDocument();
    expect(screen.getByText('950 used / 1,000 limit')).toBeInTheDocument();
    expect(screen.getByText('Plan Comparison')).toBeInTheDocument();
    // The current tier is named under the usage title and badged in the table
    expect(screen.getAllByText('Pro').length).toBeGreaterThan(1);
    expect(screen.getByText('Current')).toBeInTheDocument();
  });

  it('calls onUpgradeClick from the upgrade button', () => {
    const onUpgradeClick = renderDashboard();
    fireEvent.click(screen.getByRole('button', { name: 'Upgrade now' }));
    expect(onUpgradeClick).toHaveBeenCalledTimes(1);
  });

  it('switches to the history tab and its periods', () => {
    renderDashboard();
    const tabs = within(
      screen.getByRole('tablist', { name: 'Rate limits dashboard' })
    ).getAllByRole('tab');
    expect(tabs.map(t => t.textContent)).toEqual([
      'Current Limits',
      'Usage History',
    ]);
    selectTab(tabs[1]);
    expect(
      screen.getByRole('heading', { name: 'History' })
    ).toBeInTheDocument();
    expect(screen.getByText('Requests over time')).toBeInTheDocument();

    const periods = within(
      screen.getByRole('tablist', { name: 'History' })
    ).getAllByRole('tab');
    expect(periods.map(t => t.getAttribute('aria-selected'))).toEqual([
      'false',
      'true',
      'false',
    ]);
    selectTab(periods[0]);
    expect(periods[0]).toHaveAttribute('aria-selected', 'true');
    const results = vi.mocked(useRateLimits).mock.results;
    const { refreshHistory } = results[results.length - 1].value;
    expect(refreshHistory).toHaveBeenCalledWith('hour', 'token', 'acme');
  });

  it('shows the error with a retry button', () => {
    const state = hookState({ config: null, error: 'Boom' });
    vi.mocked(useRateLimits).mockReturnValue(state as never);
    renderDashboard();
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Failed to load rate limits: Boom'
    );
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(state.clearError).toHaveBeenCalled();
    expect(state.refreshConfig).toHaveBeenCalledWith('token', 'acme');
  });
});
