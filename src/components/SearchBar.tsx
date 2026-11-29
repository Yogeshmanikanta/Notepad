import { useState, useCallback, useRef, useEffect } from 'react';
import { Search, X, ChevronDown } from 'lucide-react';
import { CATEGORIES } from '../utils/constants';

interface Props {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  categoryFilter: string | null;
  onCategoryChange: (c: string | null) => void;
  statusFilter: 'all' | 'paid' | 'pending';
  onStatusChange: (s: 'all' | 'paid' | 'pending') => void;
  amountRange?: { min?: number; max?: number };
  onAmountRangeChange?: (range: { min?: number; max?: number }) => void;
  dateRange?: { start?: string; end?: string };
  onDateRangeChange?: (range: { start?: string; end?: string }) => void;
}

export default function SearchBar({
  searchQuery,
  onSearchChange,
  categoryFilter,
  onCategoryChange,
  statusFilter,
  onStatusChange,
  amountRange,
  onAmountRangeChange,
  dateRange,
  onDateRangeChange,
}: Props) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [localQuery, setLocalQuery] = useState(searchQuery);
  const timerRef = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    timerRef.current = setTimeout(() => {
      onSearchChange(localQuery);
    }, 300);
    return () => clearTimeout(timerRef.current);
  }, [localQuery, onSearchChange]);

  const hasFilters =
    !!categoryFilter ||
    statusFilter !== 'all' ||
    amountRange?.min !== undefined ||
    amountRange?.max !== undefined ||
    !!dateRange?.start ||
    !!dateRange?.end;

  const handleResetFilters = () => {
    onCategoryChange(null);
    onStatusChange('all');
    onAmountRangeChange?.({});
    onDateRangeChange?.({});
  };

  return (
    <div className="px-4 py-2">
      {/* Search input */}
      <div className="flex items-center gap-2">
        <div className="flex-1 relative">
          <Search
            size={16}
            strokeWidth={1.5}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted dark:text-[#8B8A83]"
          />
          <input
            type="text"
            placeholder="Search entries"
            value={localQuery}
            onChange={(e) => setLocalQuery(e.target.value)}
            className="w-full h-9 pl-9 pr-8 text-sm bg-paper dark:bg-dark-base border border-hairline dark:border-dark-hairline rounded-lg placeholder:text-muted/50 focus:outline-none focus:ring-2 focus:ring-accent"
            aria-label="Search entries"
          />
          {localQuery && (
            <button
              type="button"
              onClick={() => { setLocalQuery(''); onSearchChange(''); }}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-muted hover:text-text"
              aria-label="Clear search"
            >
              <X size={14} strokeWidth={1.5} />
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={() => setIsExpanded(!isExpanded)}
          className={`flex items-center gap-1 h-9 px-3 text-xs rounded-lg border transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-accent ${
            hasFilters
              ? 'border-accent text-accent'
              : 'border-hairline dark:border-dark-hairline text-muted dark:text-[#8B8A83]'
          }`}
          aria-label="Toggle filters"
        >
          Filters
          <ChevronDown
            size={14}
            strokeWidth={1.5}
            className={`transition-transform duration-150 ${isExpanded ? 'rotate-180' : ''}`}
          />
        </button>
      </div>

      {/* Filter panel */}
      {isExpanded && (
        <div className="mt-2 space-y-2">
          {/* Category chips */}
          <div>
            <div className="text-xs text-muted dark:text-[#8B8A83] mb-1">Category</div>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => onCategoryChange(null)}
                className={`h-7 px-2.5 text-xs rounded-md border transition-colors duration-150 ${
                  !categoryFilter
                    ? 'border-accent text-accent bg-accent/5'
                    : 'border-hairline dark:border-dark-hairline text-muted'
                }`}
              >
                All
              </button>
              {CATEGORIES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => onCategoryChange(c.id === categoryFilter ? null : c.id)}
                  className={`flex items-center gap-1 h-7 px-2.5 text-xs rounded-md border transition-colors duration-150 ${
                    c.id === categoryFilter
                      ? 'border-accent text-accent bg-accent/5'
                      : 'border-hairline dark:border-dark-hairline text-muted'
                  }`}
                >
                  <span
                    className="w-2 h-2 rounded-full flex-shrink-0"
                    style={{ backgroundColor: c.color }}
                  />
                  {c.name}
                </button>
              ))}
            </div>
          </div>

          {/* Status filter */}
          <div>
            <div className="text-xs text-muted dark:text-[#8B8A83] mb-1">Status</div>
            <div className="flex gap-1.5">
              {(['all', 'paid', 'pending'] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => onStatusChange(s)}
                  className={`h-7 px-3 text-xs rounded-md border capitalize transition-colors duration-150 ${
                    statusFilter === s
                      ? 'border-accent text-accent bg-accent/5'
                      : 'border-hairline dark:border-dark-hairline text-muted'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Amount and Date range */}
          <div className="grid grid-cols-2 gap-2 pt-1 border-t border-hairline/50 dark:border-dark-hairline/50">
            <div>
              <div className="text-xs text-muted dark:text-[#8B8A83] mb-1">Amount range (₹)</div>
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  placeholder="Min"
                  value={amountRange?.min ?? ''}
                  onChange={(e) =>
                    onAmountRangeChange?.({
                      ...amountRange,
                      min: e.target.value ? Number(e.target.value) : undefined,
                    })
                  }
                  className="w-full h-7 px-2 text-xs bg-paper dark:bg-dark-base border border-hairline dark:border-dark-hairline rounded focus:outline-none focus:ring-1 focus:ring-accent tabular-nums"
                />
                <span className="text-xs text-muted">–</span>
                <input
                  type="number"
                  placeholder="Max"
                  value={amountRange?.max ?? ''}
                  onChange={(e) =>
                    onAmountRangeChange?.({
                      ...amountRange,
                      max: e.target.value ? Number(e.target.value) : undefined,
                    })
                  }
                  className="w-full h-7 px-2 text-xs bg-paper dark:bg-dark-base border border-hairline dark:border-dark-hairline rounded focus:outline-none focus:ring-1 focus:ring-accent tabular-nums"
                />
              </div>
            </div>

            <div>
              <div className="text-xs text-muted dark:text-[#8B8A83] mb-1">Date range</div>
              <div className="flex items-center gap-1">
                <input
                  type="date"
                  value={dateRange?.start ?? ''}
                  onChange={(e) =>
                    onDateRangeChange?.({
                      ...dateRange,
                      start: e.target.value || undefined,
                    })
                  }
                  className="w-full h-7 px-1 text-[11px] bg-paper dark:bg-dark-base border border-hairline dark:border-dark-hairline rounded focus:outline-none focus:ring-1 focus:ring-accent"
                />
                <span className="text-xs text-muted">–</span>
                <input
                  type="date"
                  value={dateRange?.end ?? ''}
                  onChange={(e) =>
                    onDateRangeChange?.({
                      ...dateRange,
                      end: e.target.value || undefined,
                    })
                  }
                  className="w-full h-7 px-1 text-[11px] bg-paper dark:bg-dark-base border border-hairline dark:border-dark-hairline rounded focus:outline-none focus:ring-1 focus:ring-accent"
                />
              </div>
            </div>
          </div>

          {hasFilters && (
            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={handleResetFilters}
                className="text-xs text-muted hover:text-accent underline focus:outline-none"
              >
                Reset filters
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
