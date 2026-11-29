import { formatINR } from '../utils/format';

interface Props {
  spent: number;
  budget: number;
}

export default function BudgetBar({ spent, budget }: Props) {
  const pct = budget > 0 ? Math.min((spent / budget) * 100, 100) : 0;
  const isWarning = pct >= 80 && pct < 100;
  const isOver = spent >= budget;

  const fillColor = isOver
    ? 'var(--color-pending)'
    : isWarning
      ? 'var(--color-accent)'
      : 'var(--color-muted)';

  return (
    <div className="px-4 py-2">
      {/* Bar */}
      <div
        className="h-1 w-full rounded-full overflow-hidden"
        style={{ backgroundColor: 'var(--color-hairline)' }}
      >
        <div
          className="h-full rounded-full transition-all duration-200 ease-out"
          style={{
            width: `${Math.min(pct, 100)}%`,
            backgroundColor: fillColor,
          }}
        />
      </div>

      {/* Label */}
      <div className="flex items-center justify-between mt-1">
        <span className="text-xs tabular-nums text-muted dark:text-[#8B8A83]">
          {formatINR(spent)} of {formatINR(budget)}
        </span>
        {isWarning && !isOver && (
          <span className="text-xs text-accent">Almost at budget</span>
        )}
        {isOver && (
          <span className="text-xs text-pending">Over budget</span>
        )}
      </div>
    </div>
  );
}
