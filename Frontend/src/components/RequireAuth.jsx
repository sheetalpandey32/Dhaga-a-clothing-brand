'use client';

import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/src/hooks/useAuth.js';

function FullPageSpinner() {
  return (
    <div className="grid min-h-[60vh] place-items-center" role="status" aria-live="polite">
      <div className="flex flex-col items-center gap-4">
        <span className="h-10 w-10 animate-spin rounded-full border-2 border-brand-200 border-t-brand-700" />
        <span className="text-sm tracking-wide text-ink-500">Loading…</span>
      </div>
    </div>
  );
}

/**
 * Client-side route guard. The API enforces auth on every request; this only
 * keeps guests (or non-admins) from seeing pages they can't use.
 */
export default function RequireAuth({ children, role }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const allowed = !!user && (!role || user.role === role);

  useEffect(() => {
    if (loading) return;
    if (!user) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    else if (role && user.role !== role) router.replace('/account');
  }, [loading, user, role, router, pathname]);

  if (loading || !allowed) return <FullPageSpinner />;
  return children;
}

export { FullPageSpinner };
