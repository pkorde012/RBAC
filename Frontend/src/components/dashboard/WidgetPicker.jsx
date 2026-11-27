import { useState } from 'react';
import { DndContext, PointerSensor, closestCenter, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, arrayMove, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { ArrowDown, ArrowUp, GripVertical } from 'lucide-react';
import { Button, SlideOverDrawer } from '@/components/common';
import { WIDGET_METADATA } from '@/permissions/dashboardRegistry';

function SortableRow({ id, isHidden, onToggle, onMoveUp, onMoveDown, isFirst, isLast }) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };
  const meta = WIDGET_METADATA[id] || { title: id };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="flex items-center justify-between gap-2 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] p-3"
    >
      <div className="flex min-w-0 items-center gap-2.5">
        <button
          type="button"
          {...attributes}
          {...listeners}
          aria-label={`Drag ${meta.title}`}
          className="cursor-grab text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
        >
          <GripVertical className="h-4 w-4" aria-hidden="true" />
        </button>
        <label className="flex min-w-0 cursor-pointer items-center gap-2">
          <input
            type="checkbox"
            checked={!isHidden}
            onChange={() => onToggle(id)}
            className="h-4 w-4 rounded-[var(--radius-sm)] accent-[var(--color-brand)]"
          />
          <span className="truncate text-sm font-medium text-[var(--color-text)]">{meta.title}</span>
        </label>
      </div>

      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={onMoveUp}
          disabled={isFirst}
          aria-label={`Move ${meta.title} up`}
          className="inline-flex h-7 w-7 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-muted)] disabled:opacity-35"
        >
          <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={onMoveDown}
          disabled={isLast}
          aria-label={`Move ${meta.title} down`}
          className="inline-flex h-7 w-7 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-muted)] disabled:opacity-35"
        >
          <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

function WidgetPickerBody({ allowedKeys, currentOrder, currentHidden, onSave, onClose, isSaving }) {
  const [order, setOrder] = useState(() => [
    ...currentOrder.filter((k) => allowedKeys.includes(k)),
    ...allowedKeys.filter((k) => !currentOrder.includes(k)),
  ]);
  const [hidden, setHidden] = useState(() =>
    currentHidden.filter((k) => allowedKeys.includes(k))
  );

  const sensors = useSensors(useSensor(PointerSensor));

  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      setOrder((items) => {
        const oldIdx = items.indexOf(active.id);
        const newIdx = items.indexOf(over.id);
        return arrayMove(items, oldIdx, newIdx);
      });
    }
  };

  const toggleVisible = (key) => {
    setHidden((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));
  };

  const moveBy = (idx, delta) => {
    setOrder((items) => arrayMove(items, idx, idx + delta));
  };

  return (
    <div className="space-y-4">
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={order} strategy={verticalListSortingStrategy}>
          <div className="space-y-2">
            {order.map((key, idx) => (
              <SortableRow
                key={key}
                id={key}
                isHidden={hidden.includes(key)}
                onToggle={toggleVisible}
                isFirst={idx === 0}
                isLast={idx === order.length - 1}
                onMoveUp={() => moveBy(idx, -1)}
                onMoveDown={() => moveBy(idx, 1)}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>

      <div className="flex justify-end gap-2 border-t border-[var(--color-border)] pt-3">
        <Button
          variant="ghost"
          onClick={() => {
            setOrder(allowedKeys);
            setHidden([]);
          }}
        >
          Reset default
        </Button>
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button
          variant="primary"
          disabled={isSaving}
          onClick={() => {
            onSave({ order, hidden });
            onClose();
          }}
        >
          {isSaving ? 'Saving...' : 'Save layout'}
        </Button>
      </div>
    </div>
  );
}

/**
 * Allows hiding/reordering strictly within the role's permitted registry list (P2-05).
 */
export function WidgetPicker({
  open,
  onClose,
  allowedKeys = [],
  currentOrder = [],
  currentHidden = [],
  onSave,
  isSaving,
}) {
  return (
    <SlideOverDrawer
      open={open}
      onClose={onClose}
      title="Customise dashboard widgets"
      subtitle="Hide or reorder widgets permitted for your current role. Widgets outside your role cannot be added."
    >
      {open ? (
        <WidgetPickerBody
          allowedKeys={allowedKeys}
          currentOrder={currentOrder}
          currentHidden={currentHidden}
          onSave={onSave}
          onClose={onClose}
          isSaving={isSaving}
        />
      ) : null}
    </SlideOverDrawer>
  );
}
