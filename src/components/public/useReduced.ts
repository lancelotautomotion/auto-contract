'use client';

import { useSyncExternalStore } from 'react';
import { useReducedMotion } from 'framer-motion';

const noop = () => () => {};

/* The visitor's motion preference, read only after hydration so the server
   and the first client render agree (the server cannot know it). */
export function useReduced() {
  const reduce = useReducedMotion();
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  return mounted && !!reduce;
}
