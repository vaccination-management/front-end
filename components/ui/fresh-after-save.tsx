"use client";

import { createContext, Fragment, useCallback, useContext, useLayoutEffect, useRef, useState, type ComponentType, type ReactNode } from "react";

const MarkSavedContext = createContext<() => void>(() => {});

/**
 * With Cache Components, Next.js hides a page you leave (React `<Activity>`) instead of unmounting it, so a form's
 * state survives navigation. That keeps unsaved drafts, but after a successful save it would greet the next visit
 * with the old success screen. Once the form calls `markSaved()`, this boundary starts it over (new `key`) as soon as
 * the page is hidden, so the next visit shows an empty form. Drafts that were never saved are still kept.
 * See node_modules/next/dist/docs/app/guides/preserving-ui-state.md ("Resetting stale status messages").
 */
export function FreshAfterSave({ children }: { children: ReactNode }) {
  const [session, setSession] = useState(0);
  const saved = useRef(false);
  const markSaved = useCallback(() => {
    saved.current = true;
  }, []);

  useLayoutEffect(
    () => () => {
      if (saved.current) {
        saved.current = false;
        setSession((s) => s + 1);
      }
    },
    [],
  );

  return (
    <MarkSavedContext value={markSaved}>
      <Fragment key={session}>{children}</Fragment>
    </MarkSavedContext>
  );
}

/** Call the returned function right after a successful save (inside a `FreshAfterSave` boundary). */
export function useMarkSaved(): () => void {
  return useContext(MarkSavedContext);
}

/** Wraps a form component in its own `FreshAfterSave` boundary. */
export function withFreshAfterSave<P extends object>(Form: ComponentType<P>) {
  function FreshForm(props: P) {
    return (
      <FreshAfterSave>
        <Form {...props} />
      </FreshAfterSave>
    );
  }
  FreshForm.displayName = `FreshAfterSave(${Form.displayName ?? Form.name})`;
  return FreshForm;
}
