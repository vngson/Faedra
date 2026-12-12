'use client';

import { useActionState, useEffect, useState } from 'react';

export interface UseDialogFormStateResult<S> {
  state: S;
  formAction: (payload: FormData) => void;
  pending: boolean;
  closeOnSuccess: boolean;
}

export function useDialogFormState<S, P>(
  action: (state: S, payload: P) => Promise<S> | S,
  initialState: S,
): UseDialogFormStateResult<S> {
  const [closeOnSuccess, setCloseOnSuccess] = useState(false);
  const [state, formAction, pending] = useActionState(
    async (previous: Awaited<S>, payload: P): Promise<Awaited<S>> => {
      const result = await action(previous, payload);
      const last = result as { error?: unknown; fieldErrors?: unknown } | null;
      const hasError = last !== null && (
        Boolean(last.error) ||
        (last.fieldErrors != null && Object.keys(last.fieldErrors as Record<string, unknown>).length > 0)
      );
      // A saved action can finish before the revalidated page commits its transition.
      setCloseOnSuccess(!hasError);
      return result;
    },
    initialState as Awaited<S>,
  );

  useEffect(() => {
    if (closeOnSuccess) {
      const timer = setTimeout(() => setCloseOnSuccess(false), 0);
      return () => clearTimeout(timer);
    }
  }, [closeOnSuccess]);

  return { state, formAction: formAction as (payload: FormData) => void, pending, closeOnSuccess };
}
