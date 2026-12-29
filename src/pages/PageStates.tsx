/**
 * @fileoverview Loading and error states shared by the rate limit pages.
 */

import React from 'react';
import {
  Alert,
  Button,
  Column,
  Section,
  Spinner,
  Text,
  cn,
} from '@sudobility/ui/components';

/** The pages' frame: a padded section at the reading width of the old pages. */
export const PageSection: React.FC<{
  className?: string;
  children: NonNullable<React.ReactNode>;
}> = ({ className, children }) => (
  <Section className={cn('py-6', className)} containerClassName='max-w-4xl'>
    {children}
  </Section>
);

export const LoadingState: React.FC<{
  loadingText: string;
  className?: string;
}> = ({ loadingText, className }) => (
  <PageSection className={className}>
    <Column
      align='center'
      justify='center'
      spacing='sm'
      className='rounded-lg border border-border bg-card p-12'
    >
      <Spinner loadingText={loadingText} />
      <Text size='sm' color='muted'>
        {loadingText}
      </Text>
    </Column>
  </PageSection>
);

export const ErrorState: React.FC<{
  errorText: string;
  error: string;
  retryText: string;
  onRetry: () => void;
  className?: string;
}> = ({ errorText, error, retryText, onRetry, className }) => (
  <PageSection className={className}>
    <Column align='center' spacing='md'>
      <Alert
        variant='error'
        description={`${errorText}: ${error}`}
        className='w-full'
      />
      <Button variant='destructive' aria-label={retryText} onClick={onRetry}>
        {retryText}
      </Button>
    </Column>
  </PageSection>
);

/** Shown above data that is still on screen after a refresh failed. */
export const StaleErrorBanner: React.FC<{
  errorText: string;
  error: string;
}> = ({ errorText, error }) => (
  <Alert
    variant='warning'
    description={`${errorText}: ${error}`}
    className='mb-6'
  />
);
