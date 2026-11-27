import { NavLink } from 'react-router-dom';
import { PROJECT_MENU, usePermissions } from '@/permissions';
import { cn } from '@/utils';

export function ProjectSubNav({ projectId }) {
  const { can, getScope } = usePermissions(projectId);

  const visibleItems = PROJECT_MENU.filter((item) => {
    if (!item.permission) return true;
    if (!can(item.permission)) return false;
    if (item.requireWriteNav && getScope(item.permission) === 'read') return false;
    return true;
  });

  return (
    <nav
      aria-label="Project navigation"
      className="flex items-center gap-1 overflow-x-auto border-b border-[var(--color-border)] bg-[var(--color-surface)] px-4 sm:px-6"
    >
      {visibleItems.map((item) => (
        <NavLink
          key={item.id}
          to={`/projects/${projectId}/${item.route}`}
          end={item.route === 'settings'}
          className={({ isActive }) =>
            cn(
              'shrink-0 border-b-2 px-3 py-2.5 text-sm font-medium whitespace-nowrap transition-colors',
              isActive
                ? 'border-[var(--color-brand)] text-[var(--color-brand-text)]'
                : 'border-transparent text-[var(--color-text-secondary)] hover:border-[var(--color-border-strong)] hover:text-[var(--color-text)]'
            )
          }
        >
          {item.label}
        </NavLink>
      ))}
    </nav>
  );
}
