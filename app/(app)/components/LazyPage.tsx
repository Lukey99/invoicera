'use client';
import React, { Suspense, lazy, ComponentType } from 'react';
import LoadingSkeleton from './LoadingSkeleton';

interface LazyPageProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export default function LazyPage({ children, fallback }: LazyPageProps) {
  return (
    <Suspense fallback={fallback || <LoadingSkeleton rows={5} columns={4} />}>
      {children}
    </Suspense>
  );
}

// Helper pour créer des composants lazy avec fallback
export function createLazyComponent<T extends ComponentType<any>>(
  importFunc: () => Promise<{ default: T }>,
  fallback?: React.ReactNode
) {
  const LazyComponent = lazy(importFunc);
  
  return function WrappedLazyComponent(props: React.ComponentProps<T>) {
    return (
      <Suspense fallback={fallback || <LoadingSkeleton rows={3} columns={2} />}>
        <LazyComponent {...props} />
      </Suspense>
    );
  };
}
