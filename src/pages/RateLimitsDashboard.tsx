/**
 * @fileoverview Rate Limits Dashboard
 * @description The limits and usage-history pages behind two tabs.
 *
 * One source for web and React Native, built only from `@sudobility/ui`.
 * It does not scroll; on React Native put it in the screen's `ScrollView`.
 */

import React, { useCallback, useState } from 'react';
import {
  Column,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  cn,
} from '@sudobility/ui/components';
import { RateLimitsPage } from './RateLimitsPage';
import { RateLimitHistoryPage } from './RateLimitHistoryPage';
import type {
  RateLimitsDashboardProps,
  RateLimitsDashboardTab,
} from '../types';

const isTab = (value: string): value is RateLimitsDashboardTab =>
  value === 'limits' || value === 'history';

export const RateLimitsDashboard: React.FC<RateLimitsDashboardProps> = ({
  networkClient,
  baseUrl,
  token,
  entitySlug,
  labels,
  onUpgradeClick,
  upgradeButtonLabel,
  initialTab = 'limits',
  chartHeight = 350,
  className,
  testMode = false,
}) => {
  const [activeTab, setActiveTab] =
    useState<RateLimitsDashboardTab>(initialTab);
  const handleTabChange = useCallback((value: string) => {
    if (isTab(value)) setActiveTab(value);
  }, []);

  return (
    <Column spacing='lg' className={cn(className)}>
      <Tabs value={activeTab} onValueChange={handleTabChange}>
        <TabsList aria-label='Rate limits dashboard'>
          <TabsTrigger value='limits'>{labels.currentLimitsTab}</TabsTrigger>
          <TabsTrigger value='history'>{labels.usageHistoryTab}</TabsTrigger>
        </TabsList>

        <TabsContent value='limits'>
          <RateLimitsPage
            networkClient={networkClient}
            baseUrl={baseUrl}
            token={token}
            entitySlug={entitySlug}
            onUpgradeClick={onUpgradeClick}
            upgradeButtonLabel={upgradeButtonLabel}
            autoFetch={true}
            testMode={testMode}
            labels={labels.limitsPage}
          />
        </TabsContent>

        <TabsContent value='history'>
          <RateLimitHistoryPage
            networkClient={networkClient}
            baseUrl={baseUrl}
            token={token}
            entitySlug={entitySlug}
            autoFetch={true}
            chartHeight={chartHeight}
            testMode={testMode}
            labels={labels.historyPage}
          />
        </TabsContent>
      </Tabs>
    </Column>
  );
};

export default RateLimitsDashboard;
