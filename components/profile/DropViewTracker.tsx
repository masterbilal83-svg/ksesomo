'use client';

import { useEffect } from 'react';

export function DropViewTracker({
  username,
  dropSlug,
  enabled,
}: {
  username: string;
  dropSlug: string;
  enabled: boolean;
}) {
  useEffect(() => {
    if (!enabled) return;
    fetch('/api/analytics/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username,
        eventType: 'drop_view',
        dropSlug,
      }),
    }).catch(() => {});
  }, [username, dropSlug, enabled]);

  return null;
}
