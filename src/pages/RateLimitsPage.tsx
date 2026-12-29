/**
 * @fileoverview Rate Limits Page
 * @description Current usage per period and the tier comparison.
 *
 * One source for web and React Native, built only from `@sudobility/ui`.
 * The page renders its own `Section`: do not wrap it in another. It does not
 * scroll; on React Native put it in the screen's `ScrollView`.
 */

import React, { useCallback, useEffect, useMemo } from 'react';
import { Heading } from '@sudobility/ui/components';
import {
  UsageDashboard,
  TierComparisonTable,
  type UsageBarConfig,
  type TierDisplayData,
} from '@sudobility/ui/components/ratelimit';
import { useRateLimits } from '@sudobility/ratelimit_client';
import type { RateLimitsPageProps } from '../types';
import {
  ErrorState,
  LoadingState,
  PageSection,
  StaleErrorBanner,
} from './PageStates';

export const RateLimitsPage: React.FC<RateLimitsPageProps> = ({
  networkClient,
  baseUrl,
  token,
  entitySlug,
  labels,
  onUpgradeClick,
  upgradeButtonLabel,
  autoFetch = true,
  refreshInterval = 0,
  className,
  testMode = false,
}) => {
  const { config, isLoadingConfig, error, refreshConfig, clearError } =
    useRateLimits(networkClient, baseUrl, testMode);

  // Fetch config on mount if autoFetch is enabled
  useEffect(() => {
    if (autoFetch && token) {
      refreshConfig(token, entitySlug ?? '');
    }
  }, [autoFetch, token, entitySlug, refreshConfig]);

  // Set up refresh interval
  useEffect(() => {
    if (refreshInterval > 0 && token) {
      const intervalId = setInterval(() => {
        refreshConfig(token, entitySlug ?? '');
      }, refreshInterval);
      return () => clearInterval(intervalId);
    }
  }, [refreshInterval, token, entitySlug, refreshConfig]);

  const usageBars: UsageBarConfig[] = useMemo(() => {
    if (!config) return [];
    return [
      {
        label: labels.hourlyLabel,
        used: config.currentUsage.hourly,
        limit: config.currentLimits.hourly,
        resetsAt: config.resets?.hourly,
      },
      {
        label: labels.dailyLabel,
        used: config.currentUsage.daily,
        limit: config.currentLimits.daily,
        resetsAt: config.resets?.daily,
      },
      {
        label: labels.monthlyLabel,
        used: config.currentUsage.monthly,
        limit: config.currentLimits.monthly,
        resetsAt: config.resets?.monthly,
      },
    ];
  }, [config, labels]);

  const tiers: TierDisplayData[] = useMemo(() => {
    if (!config) return [];
    return config.tiers.map(tier => ({
      id: tier.entitlement,
      name: tier.displayName,
      hourlyLimit: tier.limits.hourly,
      dailyLimit: tier.limits.daily,
      monthlyLimit: tier.limits.monthly,
      isCurrent: tier.entitlement === config.currentEntitlement,
    }));
  }, [config]);

  const currentTierName = useMemo(() => {
    if (!config) return undefined;
    return config.tiers.find(t => t.entitlement === config.currentEntitlement)
      ?.displayName;
  }, [config]);

  const handleRetry = useCallback(() => {
    clearError();
    if (token) {
      refreshConfig(token, entitySlug ?? '');
    }
  }, [clearError, token, entitySlug, refreshConfig]);

  if (isLoadingConfig && !config) {
    return (
      <LoadingState loadingText={labels.loadingText} className={className} />
    );
  }

  if (error && !config) {
    return (
      <ErrorState
        errorText={labels.errorText}
        error={error}
        retryText={labels.retryText}
        onRetry={handleRetry}
        className={className}
      />
    );
  }

  if (!config) {
    return null;
  }

  return (
    <PageSection className={className}>
      <Heading level={2} size='2xl' weight='bold' className='mb-6'>
        {labels.title}
      </Heading>

      {error && <StaleErrorBanner errorText={labels.errorText} error={error} />}

      <UsageDashboard
        className='mb-6'
        usageBars={usageBars}
        currentTierName={currentTierName}
        labels={{
          title: labels.usageTitle,
          usedLabel: labels.usedLabel,
          limitLabel: labels.limitLabel,
          unlimitedLabel: labels.unlimitedLabel,
          remainingLabel: labels.remainingLabel,
        }}
        onUpgradeClick={onUpgradeClick}
        upgradeButtonLabel={upgradeButtonLabel}
      />

      <TierComparisonTable
        tiers={tiers}
        labels={{
          title: labels.tiersTitle,
          hourlyHeader: labels.hourlyLabel,
          dailyHeader: labels.dailyLabel,
          monthlyHeader: labels.monthlyLabel,
          unlimitedLabel: labels.unlimitedLabel,
          currentTierBadge: labels.currentTierBadge,
        }}
      />
    </PageSection>
  );
};

export default RateLimitsPage;
