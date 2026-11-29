import type { Entry } from '../db/schema';
import { formatDate, formatINR, sumEntries } from '../utils/format';
import EntryRow from './EntryRow';

interface Props {
  date: string;
  entries: Entry[];
  onEdit: (entry: Entry) => void;
  onDelete: (entry: Entry) => void;
  newEntryId?: number;
}

export default function DateGroup({ date, entries, onEdit, onDelete, newEntryId }: Props) {
  const subtotal = sumEntries(entries);

  return (
    <div>
      {/* Sticky date header */}
      <div
        className="sticky top-0 z-10 flex items-center justify-between px-4 py-2 bg-paper dark:bg-dark-base border-b border-hairline dark:border-dark-hairline"
        style={{ borderBottomWidth: 1 }}
      >
        <span className="text-xs font-medium text-muted dark:text-[#8B8A83] uppercase tracking-wide">
          {formatDate(date)}
        </span>
        <span className="text-xs font-medium tabular-nums text-muted dark:text-[#8B8A83]">
          {formatINR(subtotal)}
        </span>
      </div>

      {/* Entry rows */}
      <div>
        {entries.map((entry) => (
          <div
            key={entry.id}
            className="border-b border-hairline/50 dark:border-dark-hairline/50"
            style={{ borderBottomWidth: 1 }}
          >
            <EntryRow
              entry={entry}
              onEdit={onEdit}
              onDelete={onDelete}
              isNew={entry.id === newEntryId}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
