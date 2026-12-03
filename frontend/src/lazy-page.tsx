import React, { type ComponentType, lazy, Suspense } from 'react';

import { LoadBoundary, PageFallback } from './lazy-page-parts';

const retries = 2;
const retryDelayMs = 400;

// A dynamic import fails when the network drops or a deploy replaced the chunk files; a second try
// often works, so it is repeated before the failure is shown.
async function withRetry<T>(load: () => Promise<T>): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    try {
      return await load();
    } catch (error) {
      if (attempt >= retries) throw error;
      await new Promise((resolve) => setTimeout(resolve, retryDelayMs * (attempt + 1)));
    }
  }
}

/**
 * A page loaded on first use (#580): its code is its own chunk. Until the chunk arrives a skeleton shows; a failed
 * load is tried again twice and then reported with a button. Once `preload()` has resolved (the app calls it when
 * the browser is idle, tests may call it up front) the page renders at once, with no suspended render.
 */
export function lazyPage<P extends object>(load: () => Promise<ComponentType<P>>) {
  let loaded: ComponentType<P> | undefined;
  const fetchPage = () =>
    withRetry(load).then((component) => {
      loaded = component;
      return { default: component };
    });
  let Lazy = lazy(fetchPage) as unknown as ComponentType<P>;
  // A rejected `lazy` stays rejected, so a retry makes a new one.
  const reset = () => {
    Lazy = lazy(fetchPage);
  };
  // Reads `Lazy` when it renders, so after a retry the remounted page uses the new one.
  const Pending = (props: P) => (
    <Suspense fallback={<PageFallback />}>
      <Lazy {...props} />
    </Suspense>
  );
  const Page = (props: P) => {
    const Loaded = loaded;
    if (Loaded) return <Loaded {...props} />;
    return (
      <LoadBoundary onRetry={reset}>
        <Pending {...props} />
      </LoadBoundary>
    );
  };
  return Object.assign(Page, { preload: () => (loaded ? Promise.resolve() : fetchPage()) });
}
