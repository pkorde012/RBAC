import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { SlidersHorizontal } from 'lucide-react';
import { Button, EmptyState } from '@/components/common';
import { useAuth } from '@/hooks/useAuth';
import { useDashboardLayout } from '@/hooks/useDashboardLayout';
import { fetchDashboardWidgetsData } from '@/services';
import { WIDGET_COMPONENTS } from '@/widgets';
import { Widget } from './Widget';
import { WidgetPicker } from './WidgetPicker';

const WIDE_SUMMARY_KEYS = new Set([
  'orgHealth',
  'sprintBoard',
  'bugsBySeverity',
  'backlogHealth',
  'budgetVsActual',
]);

/**
 * Generic registry-driven role dashboard (§4 & P2-05).
 * Enforces allowed.includes(key) so tampered or saved layouts never render unauthorized widgets.
 */
export function Dashboard({
  registry,
  roleKey,
  context = 'org',
  projectId = null,
  title,
  subtitle,
  primaryAction = null,
}) {
  const { user, isPreviewMode } = useAuth();
  const [pickerOpen, setPickerOpen] = useState(false);

  const allowedKeys = registry[roleKey] ?? [];
  const { layout, saveLayout, isSaving } = useDashboardLayout({
    context,
    roleKey,
    projectId,
  });

  const dataQuery = useQuery({
    queryKey: ['dashboard-widgets-data', user?.id, context, projectId],
    queryFn: () => fetchDashboardWidgetsData({ context, projectId }),
    enabled: Boolean(user?.id && roleKey),
  });

  const effectiveOrder = layout?.order?.length
    ? [
        ...layout.order.filter((key) => allowedKeys.includes(key)),
        ...allowedKeys.filter((key) => !layout.order.includes(key)),
      ]
    : allowedKeys;

  const hiddenSet = new Set(layout?.hidden ?? []);
  const visibleKeys = effectiveOrder.filter((key) => allowedKeys.includes(key) && !hiddenSet.has(key));
  const widgetDataMap = dataQuery.data?.widgets ?? {};

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--color-border)] pb-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--color-text)]">{title}</h1>
          {subtitle ? (
            <p className="mt-1 text-sm text-[var(--color-text-secondary)]">{subtitle}</p>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="hidden rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-1 text-xs text-[var(--color-text-muted)] sm:inline">
            Permissions sync every 45s
          </span>
          {!isPreviewMode && allowedKeys.length > 0 ? (
            <Button variant="secondary" size="sm" onClick={() => setPickerOpen(true)}>
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              Customise widgets
            </Button>
          ) : null}
          {primaryAction}
        </div>
      </div>

      {visibleKeys.length === 0 ? (
        <EmptyState
          title="All widgets are currently hidden"
          description="Use Customise widgets to restore one or more panels for your role."
          action={
            <Button variant="secondary" onClick={() => setPickerOpen(true)}>
              Customise widgets
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {visibleKeys.map((key, idx) => {
            const shouldSpanTwo =
              WIDE_SUMMARY_KEYS.has(key) || (idx === 0 && visibleKeys.length % 2 === 1);
            return (
              <Widget
                key={key}
                widgetKey={key}
                data={widgetDataMap[key]}
                isLoading={dataQuery.isLoading}
                component={WIDGET_COMPONENTS[key]}
                className={shouldSpanTwo ? 'lg:col-span-2' : undefined}
              />
            );
          })}
        </div>
      )}

      <WidgetPicker
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        allowedKeys={allowedKeys}
        currentOrder={effectiveOrder}
        currentHidden={layout?.hidden ?? []}
        onSave={saveLayout}
        isSaving={isSaving}
      />
    </div>
  );
}
