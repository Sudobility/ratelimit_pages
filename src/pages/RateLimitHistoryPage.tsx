/**
 * @fileoverview Rate Limit History Page
 * @description Usage history per hour, day or month, as a chart.
 *
 * One source for web and React Native, built only from `@sudobility/ui`.
 * The page renders its own `Section`: do not wrap it in another. It does not
 * scroll; on React Native put it in the screen's `ScrollView`.
 */

import React, { useCallback, useEffect, useState } from 'react';
import {
  Heading,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  cn,
} from '@sudobility/ui/components';
import {
  UsageHistoryChart,
  type HistoryEntryData,
  type PeriodType,
} from '@sudobility/ui/components/ratelimit';
import { useRateLimits } from '@sudobility/ratelimit_client';
import { RateLimitPeriodType } from '@sudobility/types';
import type { RateLimitHistoryPageProps, HistoryPeriodType } from '../types';
import {
  ErrorState,
  LoadingState,
  PageSection,
  StaleErrorBanner,
} from './PageStates';

const PERIODS = [
  RateLimitPeriodType.HOUR,
  RateLimitPeriodType.DAY,
  RateLimitPeriodType.MONTH,
] as const;

const isPeriod = (value: string): value is HistoryPeriodType =>
  (PERIODS as readonly string[]).includes(value);

export const RateLimitHistoryPage: React.FC<RateLimitHistoryPageProps> = ({
  networkClient,
  baseUrl,
  token,
  entitySlug,
  labels,
  initialPeriodType = RateLimitPeriodType.DAY,
  autoFetch = true,
  chartHeight = 300,
  className,
  barColor,
  limitLineColor,
  showLimitLine = true,
  testMode = false,
}) => {
  const [selectedPeriod, setSelectedPeriod] =
    useState<HistoryPeriodType>(initialPeriodType);

  const { history, isLoadingHistory, error, refreshHistory, clearError } =
    useRateLimits(networkClient, baseUrl, testMode);

  // Entries on screen: kept while the next period loads, so the chart does
  // not flicker (stale-while-revalidate).
  const [displayedEntries, setDisplayedEntries] = useState<HistoryEntryData[]>(
    []
  );

  useEffect(() => {
    if (autoFetch && token) {
      refreshHistory(selectedPeriod, token, entitySlug ?? '');
    }
  }, [autoFetch, token, entitySlug, selectedPeriod, refreshHistory]);

  useEffect(() => {
    if (history?.entries) {
      setDisplayedEntries(
        history.entries.map(entry => ({
          periodStart: entry.periodStart,
          periodEnd: entry.periodEnd,
          requestCount: entry.requestCount,
          limit: entry.limit,
        }))
      );
    }
  }, [history]);

  const handlePeriodChange = useCallback((value: string) => {
    if (isPeriod(value)) setSelectedPeriod(value);
  }, []);

  const handleRetry = useCallback(() => {
    clearError();
    if (token) {
      refreshHistory(selectedPeriod, token, entitySlug ?? '');
    }
  }, [clearError, token, entitySlug, selectedPeriod, refreshHistory]);

  const chartPeriodType: PeriodType = selectedPeriod;

  // Full loading state only on the first load
  if (isLoadingHistory && !history) {
    return (
      <LoadingState loadingText={labels.loadingText} className={className} />
    );
  }

  // Error state only when there is no stale data to show
  if (error && !history) {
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

  const tabLabels: Record<HistoryPeriodType, string> = {
    [RateLimitPeriodType.HOUR]: labels.hourlyTab,
    [RateLimitPeriodType.DAY]: labels.dailyTab,
    [RateLimitPeriodType.MONTH]: labels.monthlyTab,
  };

  return (
    <PageSection className={className}>
      <Heading level={2} size='2xl' weight='bold' className='mb-6'>
        {labels.title}
      </Heading>

      {error && <StaleErrorBanner errorText={labels.errorText} error={error} />}

      <Tabs value={selectedPeriod} onValueChange={handlePeriodChange}>
        <TabsList aria-label={labels.title} className='mb-6'>
          {PERIODS.map(period => (
            <TabsTrigger key={period} value={period}>
              {tabLabels[period]}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent
          value={selectedPeriod}
          aria-label={labels.chartTitle || labels.title}
          className={cn(
            'transition-opacity duration-200',
            isLoadingHistory ? 'opacity-50' : 'opacity-100'
          )}
        >
          <UsageHistoryChart
            entries={displayedEntries}
            periodType={chartPeriodType}
            labels={{
              title: labels.chartTitle,
              requestsLabel: labels.requestsLabel,
              limitLabel: labels.limitLabel,
              noDataLabel: labels.noDataLabel,
            }}
            height={chartHeight}
            barColor={barColor}
            limitLineColor={limitLineColor}
            showLimitLine={showLimitLine}
          />
        </TabsContent>
      </Tabs>
    </PageSection>
  );
};

export default RateLimitHistoryPage;
