import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Lock, Delete } from 'lucide-react';
import { useStore } from './store/useStore';
import { useTheme } from './hooks/useTheme';
import { usePersistStorage } from './hooks/usePersistStorage';
import BottomNav from './components/BottomNav';
import UpdatePrompt from './components/UpdatePrompt';
import NotesPage from './pages/NotesPage';
import InsightsPage from './pages/InsightsPage';
import ExportPage from './pages/ExportPage';
import SettingsPage from './pages/SettingsPage';
import NytLabsLogo from './components/NytLabsLogo';

export default function App() {
  const loadEntries = useStore((s) => s.loadEntries);
  const loadSettings = useStore((s) => s.loadSettings);
  const settings = useStore((s) => s.settings);

  const [isUnlocked, setIsUnlocked] = useState(false);
  const [pinEntry, setPinEntry] = useState('');
  const [pinError, setPinError] = useState(false);

  // Initialize
  useEffect(() => {
    loadSettings().then(() => loadEntries());
  }, [loadSettings, loadEntries]);

  // Apply theme
  useTheme();

  // Persist storage
  usePersistStorage();

  const handlePinDigit = (digit: string) => {
    if (pinEntry.length < 4) {
      const next = pinEntry + digit;
      setPinEntry(next);
      setPinError(false);
      if (next.length === 4) {
        if (next === settings?.pin) {
          setIsUnlocked(true);
        } else {
          setPinError(true);
          setTimeout(() => setPinEntry(''), 400);
        }
      }
    }
  };

  const handlePinBackspace = () => {
    setPinEntry((prev) => prev.slice(0, -1));
    setPinError(false);
  };

  // If PIN lock is required and not yet unlocked
  if (settings?.pinEnabled && settings?.pin && !isUnlocked) {
    return (
      <div className="min-h-screen bg-paper dark:bg-dark-base flex flex-col items-center justify-center px-4">
        <div className="w-full max-w-xs flex flex-col items-center">
          <NytLabsLogo size="md" />
          <div className="mt-8 mb-6 flex flex-col items-center">
            <Lock size={20} strokeWidth={1.5} className="text-muted dark:text-[#8B8A83] mb-2" />
            <h2 className="text-sm font-medium text-text dark:text-[#E8E6DC]">
              Enter PIN
            </h2>
            {/* PIN Dots */}
            <div className="flex gap-3 mt-4">
              {[0, 1, 2, 3].map((i) => (
                <div
                  key={i}
                  className={`w-3 h-3 rounded-full border transition-all duration-150 ${
                    pinError
                      ? 'border-pending bg-pending'
                      : i < pinEntry.length
                        ? 'border-accent bg-accent'
                        : 'border-hairline dark:border-dark-hairline bg-surface dark:bg-dark-surface'
                  }`}
                />
              ))}
            </div>
            {pinError && (
              <span className="text-xs text-pending mt-2">Incorrect PIN</span>
            )}
          </div>

          {/* Keypad */}
          <div className="w-full grid grid-cols-3 gap-3">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => handlePinDigit(n)}
                className="h-12 text-lg font-medium rounded-lg border border-hairline dark:border-dark-hairline bg-surface dark:bg-dark-surface text-text dark:text-[#E8E6DC] active:bg-hairline/30 focus:outline-none focus:ring-2 focus:ring-accent tabular-nums"
              >
                {n}
              </button>
            ))}
            <div />
            <button
              type="button"
              onClick={() => handlePinDigit('0')}
              className="h-12 text-lg font-medium rounded-lg border border-hairline dark:border-dark-hairline bg-surface dark:bg-dark-surface text-text dark:text-[#E8E6DC] active:bg-hairline/30 focus:outline-none focus:ring-2 focus:ring-accent tabular-nums"
            >
              0
            </button>
            <button
              type="button"
              onClick={handlePinBackspace}
              className="h-12 flex items-center justify-center rounded-lg border border-hairline dark:border-dark-hairline bg-surface dark:bg-dark-surface text-muted hover:text-text active:bg-hairline/30 focus:outline-none focus:ring-2 focus:ring-accent"
              aria-label="Delete digit"
            >
              <Delete size={18} strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-paper dark:bg-dark-base pt-safe">
        <div className="mx-auto max-w-[720px]">
          <Routes>
            <Route path="/" element={<NotesPage />} />
            <Route path="/insights" element={<InsightsPage />} />
            <Route path="/export" element={<ExportPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Routes>
        </div>

        <BottomNav />
        <UpdatePrompt />
      </div>
    </BrowserRouter>
  );
}
