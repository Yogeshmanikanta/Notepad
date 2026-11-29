import { useEffect, useState } from 'react';
import type { Entry } from '../db/schema';

interface Props {
  entry: Entry | null;
  onUndo: () => void;
}

export default function UndoSnackbar({ entry, onUndo }: Props) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (entry) {
      setVisible(true);
      const timer = setTimeout(() => setVisible(false), 5000);
      return () => clearTimeout(timer);
    } else {
      setVisible(false);
    }
  }, [entry]);

  if (!visible || !entry) return null;

  return (
    <div className="fixed bottom-[108px] left-4 right-4 z-50 mx-auto max-w-[688px] snackbar-enter">
      <div className="flex items-center justify-between px-4 py-3 rounded-lg bg-text dark:bg-[#E8E6DC] text-surface dark:text-dark-base text-sm">
        <span>Entry deleted</span>
        <button
          type="button"
          onClick={() => {
            onUndo();
            setVisible(false);
          }}
          className="text-accent font-medium hover:underline focus:outline-none"
        >
          Undo
        </button>
      </div>
    </div>
  );
}
