import { memo, useRef, useState, useCallback } from 'react';
import { Trash2, Camera } from 'lucide-react';
import type { Entry } from '../db/schema';
import { getCategoryById } from '../utils/constants';
import { formatINR } from '../utils/format';

interface Props {
  entry: Entry;
  onEdit: (entry: Entry) => void;
  onDelete: (entry: Entry) => void;
  isNew?: boolean;
}

export default memo(function EntryRow({ entry, onEdit, onDelete, isNew }: Props) {
  const category = getCategoryById(entry.category);
  const [swipeX, setSwipeX] = useState(0);
  const startX = useRef(0);
  const swiping = useRef(false);

  const onTouchStart = useCallback((e: React.TouchEvent) => {
    startX.current = e.touches[0].clientX;
    swiping.current = false;
  }, []);

  const onTouchMove = useCallback((e: React.TouchEvent) => {
    const dx = e.touches[0].clientX - startX.current;
    if (dx < -10) {
      swiping.current = true;
      setSwipeX(Math.max(dx, -80));
    } else if (!swiping.current) {
      setSwipeX(0);
    }
  }, []);

  const onTouchEnd = useCallback(() => {
    if (swipeX < -60) {
      onDelete(entry);
    }
    setSwipeX(0);
    swiping.current = false;
  }, [swipeX, entry, onDelete]);

  const handleClick = useCallback(() => {
    if (!swiping.current) {
      onEdit(entry);
    }
  }, [entry, onEdit]);

  return (
    <div className="swipe-container">
      {/* Delete reveal */}
      <div
        className="swipe-delete-bg"
        style={{ width: 80, opacity: Math.min(Math.abs(swipeX) / 60, 1) }}
      >
        <Trash2 size={16} strokeWidth={1.5} />
      </div>

      {/* Row content */}
      <div
        className={`relative flex items-center gap-3 px-4 py-3 bg-surface dark:bg-dark-surface cursor-pointer active:bg-hairline/30 dark:active:bg-dark-hairline/30 ${isNew ? 'entry-slide-in' : ''}`}
        style={{
          transform: `translateX(${swipeX}px)`,
          transition: swipeX === 0 ? 'transform 150ms ease-out' : 'none',
        }}
        onClick={handleClick}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => { if (e.key === 'Enter') handleClick(); }}
        aria-label={`${entry.name}, ${formatINR(entry.amount)}`}
      >
        {/* Left: name + category */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-text dark:text-[#E8E6DC] truncate">
              {entry.name}
            </span>
            {entry.status === 'pending' && (
              <span
                className="inline-block w-1.5 h-1.5 rounded-full flex-shrink-0"
                style={{ backgroundColor: '#C2410C' }}
                aria-label="Pending"
              />
            )}
          </div>
          <div className="flex items-center gap-2 mt-0.5">
            <span
              className="inline-block w-2 h-2 rounded-full flex-shrink-0"
              style={{ backgroundColor: category.color }}
            />
            <span className="text-xs text-muted dark:text-[#8B8A83] truncate">
              {category.name}
            </span>
            <span className="text-xs text-muted/60 dark:text-[#8B8A83]/60">
              {entry.paymentMode}
            </span>
            {entry.receiptPhoto && (
              <span className="text-muted/60 dark:text-[#8B8A83]/60 flex items-center" title="Has receipt">
                <Camera size={11} strokeWidth={1.5} />
              </span>
            )}
          </div>
        </div>

        {/* Right: amount + delete */}
        <div className="flex items-center gap-2">
          <span
            className={`text-sm font-medium tabular-nums whitespace-nowrap ${
              entry.amount < 0
                ? 'text-paid'
                : 'text-text dark:text-[#E8E6DC]'
            }`}
          >
            {formatINR(entry.amount)}
          </span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(entry);
            }}
            className="p-1.5 rounded-lg text-muted/60 dark:text-[#8B8A83]/60 hover:text-pending hover:bg-pending/10 focus:outline-none focus:ring-2 focus:ring-accent transition-colors duration-150"
            aria-label={`Delete ${entry.name}`}
            title="Delete entry"
          >
            <Trash2 size={15} strokeWidth={1.5} />
          </button>
        </div>
      </div>
    </div>
  );
});
