import { useQuery } from '@tanstack/react-query';
import { Bell } from 'lucide-react';
import { SlideOverDrawer, EmptyState } from '@/components/common';
import { fetchNotifications } from '@/services';
import { formatRelativeTime } from '@/utils';

export function NotificationPanel({ open, onClose }) {
  const query = useQuery({
    queryKey: ['notifications'],
    queryFn: fetchNotifications,
    enabled: open,
  });

  const notifications = query.data?.notifications || [];

  return (
    <SlideOverDrawer
      open={open}
      onClose={onClose}
      title="Notifications"
      subtitle="Scoped to records your role is permitted to access"
      size="md"
    >
      {query.isLoading ? (
        <p className="text-sm text-[var(--color-text-muted)]">Loading notifications...</p>
      ) : notifications.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No notifications"
          description="You are caught up. Updates appear here when deliverables or assignments change."
        />
      ) : (
        <ul className="divide-y divide-[var(--color-border)]">
          {notifications.map((item) => (
            <li key={item.id} className="py-3.5 first:pt-0">
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm font-medium text-[var(--color-text)]">{item.title}</p>
                <span className="shrink-0 text-xs text-[var(--color-text-muted)]">
                  {formatRelativeTime(item.createdAt)}
                </span>
              </div>
              {item.summary ? (
                <p className="mt-1 text-sm text-[var(--color-text-secondary)]">{item.summary}</p>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </SlideOverDrawer>
  );
}
