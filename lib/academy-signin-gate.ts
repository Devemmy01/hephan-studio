/*
 * Signing in through the Academy form is two steps: Firebase signs the user
 * in, then the form creates their Academy session (which also creates the
 * learner record on first sign-up). The dashboard listens for Firebase's
 * sign-in and loads straight away, so without this gate it could ask for the
 * learner's courses before the record exists and show an error to a brand-new
 * learner. The form holds the gate for the whole sign-in; the dashboard waits
 * for it before loading.
 */

let pending: Promise<void> | null = null;

/** Run a sign-in, keeping the dashboard waiting until it settles either way. */
export async function holdDashboardUntil<T>(work: () => Promise<T>): Promise<T> {
  let release = () => {};
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  pending = gate;
  try {
    return await work();
  } finally {
    release();
    if (pending === gate) pending = null;
  }
}

/** Resolves at once unless a sign-in from the form is still in progress. */
export function signInSettled(): Promise<void> {
  return pending ?? Promise.resolve();
}
