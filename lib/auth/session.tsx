// lib/auth/session.tsx
'use client';

import { useEffect, type ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from '@/i18n/navigation';
import { safeNextPath } from '@/lib/auth/constants';
import { setSessionPermissions } from '@/lib/auth/permissions';
import { api, continueWithGoogle, login, logout, refreshSession, type SessionUser } from '@/lib/api/client';
import { CurrencyProvider } from '@/lib/money';
import { queryKeys } from '@/lib/query/keys';
import { dropUserData } from '@/lib/query/reset';

// ---------------------------------------------------------------------------
// The current user, as a query
// ---------------------------------------------------------------------------

/**
 * The logged-in user, or null when nobody is logged in.
 * On a page load this runs one refresh (cookie -> new access token + user);
 * after logging in, the login mutation fills it, so no request is needed.
 */
function useSessionQuery() {
  return useQuery({
    queryKey: queryKeys.session,
    queryFn: async (): Promise<SessionUser | null> => (await refreshSession())?.user ?? null,
    // The user only changes when we log in/out, and then we update it ourselves.
    staleTime: Infinity,
    refetchOnWindowFocus: false,
    // "Not logged in" is null, not an error, so only connection problems are
    // retried (the QueryProvider default: at most twice).
  });
}

/** The current user. Only use inside <SessionProvider>, where it is always loaded. */
export function useSession() {
  const { data } = useSessionQuery();
  if (!data) throw new Error('useSession must be used inside <SessionProvider>');
  return data;
}

/** Wraps the logged-in part of the app. Sends anyone without a session to /login. */
export function SessionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { data: user, isPending, isError, refetch, isFetching } = useSessionQuery();
  const loggedOut = !isPending && !isError && !user;

  useEffect(() => {
    if (loggedOut) router.replace('/login');
  }, [loggedOut, router]);

  // Server unreachable: say so, instead of pretending the user is logged out
  // (proxy.ts would send them straight back here, in a loop).
  if (isError) return <SessionUnreachable onRetry={() => refetch()} retrying={isFetching} />;

  // Nothing of the app is shown until we know who is logged in; then every amount is
  // in the company's currency.
  if (!user) return <SessionLoading />;
  // Before anything below asks can(): a custom role's permissions come from the session.
  setSessionPermissions(user.permissions);
  return <CurrencyProvider currency={user.company.currency}>{children}</CurrencyProvider>;
}

function SessionUnreachable({ onRetry, retrying }: { onRetry: () => void; retrying: boolean }) {
  const t = useTranslations('Session');
  return (
    <div role="alert" className="bg-canvas flex min-h-dvh flex-col items-center justify-center gap-4 p-6 text-center">
      <p className="text-ink text-sm font-semibold">{t('unreachable')}</p>
      <button
        type="button"
        onClick={onRetry}
        disabled={retrying}
        className="rounded-btn bg-brand hover:bg-brand/90 flex h-10 items-center gap-2 px-5 text-sm font-bold text-white disabled:opacity-60"
      >
        {retrying && <Loader2 className="size-4 animate-spin" />}
        {t('retry')}
      </button>
    </div>
  );
}

function SessionLoading() {
  const t = useTranslations('Session');
  return (
    <div role="status" className="bg-canvas text-muted flex min-h-dvh items-center justify-center gap-2 text-sm">
      <Loader2 className="size-4 animate-spin" />
      {t('loading')}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Mutations
// ---------------------------------------------------------------------------

export function useLoginMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: login,
    // Start from an empty cache (nothing left over from an earlier session on this tab),
    // then fill the session straight away so the dashboard opens without another request.
    onSuccess: (user) => {
      dropUserData(queryClient);
      queryClient.setQueryData(queryKeys.session, user);
    },
  });
}

/** "Continue with Google": signs in (or joins, or creates the company) like a login does. */
export function useGoogleSignInMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: continueWithGoogle,
    onSuccess: (user) => {
      dropUserData(queryClient);
      queryClient.setQueryData(queryKeys.session, user);
    },
  });
}

export type RegisterInput = {
  fullName: string;
  companyName: string;
  email: string;
  password: string;
  /** The language of the "confirm your email" email. */
  locale: 'ar' | 'en';
};

export function useRegisterMutation() {
  return useMutation({
    mutationFn: (input: RegisterInput) =>
      api<{ user: SessionUser }>('/api/auth/register', { method: 'POST', auth: false, body: input }),
  });
}

export function useLogoutMutation() {
  const queryClient = useQueryClient();
  const router = useRouter();
  return useMutation({
    mutationFn: logout,
    onSettled: () => {
      // Mark the session as logged out (SessionProvider takes the app off the screen),
      // then drop the cached data: the next person on this browser must not see it.
      queryClient.setQueryData(queryKeys.session, null);
      dropUserData(queryClient);
      // The router may still hold pages fetched while signed in (/login was a redirect).
      router.refresh();
      router.replace('/login');
    },
  });
}

/**
 * Goes on once signed in: back to the page that sent us to log in (proxy.ts adds ?next=),
 * else the dashboard. The router's cache is dropped first: it still holds what it fetched
 * while signed out (the landing page prefetches /dashboard, which was then a redirect to
 * /login), and reusing that kept people on the login page after signing in.
 */
export function useGoAfterSignIn() {
  const router = useRouter();
  return () => {
    // Read at that moment, not with useSearchParams, so the pages can still prerender.
    const next = safeNextPath(new URLSearchParams(window.location.search).get('next'));
    router.refresh();
    router.replace(next ?? '/dashboard');
  };
}
