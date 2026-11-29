import { NavLink } from 'react-router-dom';
import { NotebookPen, BarChart3, FileDown, SlidersHorizontal } from 'lucide-react';

const NAV_ITEMS = [
  { to: '/', icon: NotebookPen, label: 'Notes' },
  { to: '/insights', icon: BarChart3, label: 'Insights' },
  { to: '/export', icon: FileDown, label: 'Export' },
  { to: '/settings', icon: SlidersHorizontal, label: 'Settings' },
] as const;

export default function BottomNav() {
  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-40 border-t bg-surface dark:bg-dark-surface border-hairline dark:border-dark-hairline pb-safe"
      style={{ borderTopWidth: 1 }}
    >
      <div className="mx-auto flex max-w-[720px] items-center justify-around">
        {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex min-h-[44px] min-w-[44px] flex-col items-center justify-center gap-0.5 px-3 py-2 text-[11px] transition-colors duration-150 ${
                isActive
                  ? 'text-accent'
                  : 'text-muted dark:text-[#8B8A83]'
              }`
            }
            aria-label={label}
          >
            <Icon size={20} strokeWidth={1.5} />
            <span>{label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
