import { useState, useCallback, useEffect } from 'react';
import { Moon, Sun, Monitor, Plus, Trash2, Bell, Lock, Check } from 'lucide-react';
import { useTheme } from '../hooks/useTheme';
import { useStore } from '../store/useStore';
import { useRecurring } from '../hooks/useRecurring';
import { CATEGORIES, PAYMENT_MODES, BRAND_NAME, APP_NAME } from '../utils/constants';
import type { RecurringBill } from '../db/schema';
import NytLabsLogo from '../components/NytLabsLogo';
import { db } from '../db/database';
import { formatINR } from '../utils/format';

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const settings = useStore((s) => s.settings);
  const updateSettings = useStore((s) => s.updateSettings);
  const { bills, addBill, deleteBill } = useRecurring();

  const [budgetInput, setBudgetInput] = useState(String(settings?.monthlyBudget ?? 30000));
  const [pinInput, setPinInput] = useState('');
  const [showPinSetup, setShowPinSetup] = useState(false);
  const [pinMessage, setPinMessage] = useState('');
  const [showAddBill, setShowAddBill] = useState(false);
  const [newBill, setNewBill] = useState({
    name: '',
    amount: '',
    category: 'other',
    paymentMode: 'UPI' as const,
    dueDay: '1',
  });

  useEffect(() => {
    if (settings?.monthlyBudget) {
      setBudgetInput(String(settings.monthlyBudget));
    }
  }, [settings?.monthlyBudget]);

  const handleTogglePin = useCallback(async () => {
    if (settings?.pinEnabled) {
      await updateSettings({ pinEnabled: false, pin: undefined });
      setPinMessage('PIN lock disabled');
    } else {
      setShowPinSetup(true);
    }
  }, [settings?.pinEnabled, updateSettings]);

  const handleSavePin = useCallback(async () => {
    if (pinInput.length !== 4 || !/^\d{4}$/.test(pinInput)) {
      setPinMessage('Enter a 4-digit numerical PIN');
      return;
    }
    await updateSettings({ pinEnabled: true, pin: pinInput });
    setShowPinSetup(false);
    setPinInput('');
    setPinMessage('PIN set');
  }, [pinInput, updateSettings]);

  const handleBudgetSave = useCallback(async () => {
    const val = parseInt(budgetInput, 10);
    if (!isNaN(val) && val > 0) {
      await updateSettings({ monthlyBudget: val });
    }
  }, [budgetInput, updateSettings]);

  const handleAddBill = useCallback(async () => {
    const amount = parseFloat(newBill.amount);
    if (!newBill.name.trim() || isNaN(amount) || amount <= 0) return;

    await addBill({
      name: newBill.name.trim(),
      amount,
      category: newBill.category,
      paymentMode: newBill.paymentMode,
      dueDay: parseInt(newBill.dueDay, 10),
      isActive: true,
    });

    setNewBill({ name: '', amount: '', category: 'other', paymentMode: 'UPI', dueDay: '1' });
    setShowAddBill(false);
  }, [newBill, addBill]);

  const handleClearData = useCallback(async () => {
    if (window.confirm('This will delete all entries. This cannot be undone.')) {
      await db.entries.clear();
      await db.recurring.clear();
      window.location.reload();
    }
  }, []);

  const [showInstall, setShowInstall] = useState(false);

  return (
    <div className="min-h-screen pb-[60px]">
      <div className="px-4 py-4">
        <NytLabsLogo />
      </div>

      {/* Theme */}
      <section className="px-4 pb-4">
        <h3 className="text-xs font-medium text-muted dark:text-[#8B8A83] uppercase tracking-wide mb-2">
          Appearance
        </h3>
        <div className="flex gap-1.5">
          {([
            { key: 'light', icon: Sun, label: 'Light' },
            { key: 'dark', icon: Moon, label: 'Dark' },
            { key: 'system', icon: Monitor, label: 'System' },
          ] as const).map(({ key, icon: Icon, label }) => (
            <button
              key={key}
              type="button"
              onClick={() => setTheme(key)}
              className={`flex-1 flex items-center justify-center gap-1.5 h-10 text-sm rounded-lg border transition-colors duration-150 ${
                theme === key
                  ? 'border-accent text-accent bg-accent/5'
                  : 'border-hairline dark:border-dark-hairline text-muted dark:text-[#8B8A83]'
              }`}
            >
              <Icon size={16} strokeWidth={1.5} />
              {label}
            </button>
          ))}
        </div>
      </section>

      {/* Budget */}
      <section className="px-4 pb-4">
        <h3 className="text-xs font-medium text-muted dark:text-[#8B8A83] uppercase tracking-wide mb-2">
          Monthly budget
        </h3>
        <div className="flex gap-2">
          <input
            type="text"
            inputMode="numeric"
            value={budgetInput}
            onChange={(e) => setBudgetInput(e.target.value)}
            onBlur={handleBudgetSave}
            className="flex-1 h-10 px-3 text-sm tabular-nums bg-paper dark:bg-dark-base border border-hairline dark:border-dark-hairline rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
            aria-label="Monthly budget"
          />
        </div>
      </section>

      {/* Security / PIN Lock */}
      <section className="px-4 pb-4">
        <h3 className="text-xs font-medium text-muted dark:text-[#8B8A83] uppercase tracking-wide mb-2">
          Security
        </h3>
        <div className="p-3 rounded-lg border border-hairline dark:border-dark-hairline bg-surface dark:bg-dark-surface space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Lock size={16} strokeWidth={1.5} className="text-muted dark:text-[#8B8A83]" />
              <span className="text-sm text-text dark:text-[#E8E6DC]">PIN lock</span>
            </div>
            <button
              type="button"
              onClick={handleTogglePin}
              className={`h-7 px-3 text-xs rounded-md border font-medium transition-colors duration-150 ${
                settings?.pinEnabled
                  ? 'border-paid text-paid bg-paid/5'
                  : 'border-hairline dark:border-dark-hairline text-muted'
              }`}
            >
              {settings?.pinEnabled ? 'Enabled' : 'Disabled'}
            </button>
          </div>

          {showPinSetup && (
            <div className="pt-2 border-t border-hairline/50 dark:border-dark-hairline/50 space-y-2">
              <div className="text-xs text-muted dark:text-[#8B8A83]">Set 4-digit PIN</div>
              <div className="flex gap-2">
                <input
                  type="password"
                  maxLength={4}
                  inputMode="numeric"
                  placeholder="••••"
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ''))}
                  className="w-28 h-9 px-3 text-center tracking-widest text-base bg-paper dark:bg-dark-base border border-hairline dark:border-dark-hairline rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
                />
                <button
                  type="button"
                  onClick={handleSavePin}
                  className="h-9 px-4 text-xs font-medium text-white bg-accent hover:bg-accent-pressed rounded-lg transition-colors duration-150"
                >
                  Save PIN
                </button>
                <button
                  type="button"
                  onClick={() => setShowPinSetup(false)}
                  className="h-9 px-3 text-xs text-muted border border-hairline dark:border-dark-hairline rounded-lg hover:bg-hairline/30"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {pinMessage && (
            <div className="text-xs text-muted dark:text-[#8B8A83]">{pinMessage}</div>
          )}
        </div>
      </section>

      {/* Recurring bills */}
      <section className="px-4 pb-4">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-xs font-medium text-muted dark:text-[#8B8A83] uppercase tracking-wide">
            Recurring bills
          </h3>
          <button
            type="button"
            onClick={() => setShowAddBill(!showAddBill)}
            className="flex items-center gap-1 text-xs text-accent hover:text-accent-pressed focus:outline-none focus:ring-2 focus:ring-accent rounded"
          >
            <Plus size={14} strokeWidth={1.5} />
            Add
          </button>
        </div>

        {/* Bill list */}
        {bills.length === 0 && !showAddBill && (
          <p className="text-xs text-muted dark:text-[#8B8A83]">No recurring bills set up.</p>
        )}

        {bills.map((bill) => (
          <div
            key={bill.id}
            className="flex items-center justify-between py-2 border-b border-hairline/50 dark:border-dark-hairline/50"
            style={{ borderBottomWidth: 1 }}
          >
            <div>
              <div className="text-sm text-text dark:text-[#E8E6DC]">{bill.name}</div>
              <div className="text-xs text-muted dark:text-[#8B8A83]">
                Day {bill.dueDay} · {bill.paymentMode}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm tabular-nums text-text dark:text-[#E8E6DC]">
                {formatINR(bill.amount)}
              </span>
              <button
                type="button"
                onClick={() => bill.id && deleteBill(bill.id)}
                className="p-1.5 text-muted hover:text-pending rounded focus:outline-none focus:ring-2 focus:ring-accent"
                aria-label="Delete bill"
              >
                <Trash2 size={14} strokeWidth={1.5} />
              </button>
            </div>
          </div>
        ))}

        {/* Add bill form */}
        {showAddBill && (
          <div className="mt-2 p-3 rounded-lg border border-hairline dark:border-dark-hairline bg-surface dark:bg-dark-surface space-y-2">
            <input
              type="text"
              placeholder="Bill name"
              value={newBill.name}
              onChange={(e) => setNewBill({ ...newBill, name: e.target.value })}
              className="w-full h-9 px-3 text-sm bg-paper dark:bg-dark-base border border-hairline dark:border-dark-hairline rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
            />
            <div className="flex gap-2">
              <input
                type="text"
                inputMode="decimal"
                placeholder="Amount"
                value={newBill.amount}
                onChange={(e) => setNewBill({ ...newBill, amount: e.target.value })}
                className="flex-1 h-9 px-3 text-sm tabular-nums bg-paper dark:bg-dark-base border border-hairline dark:border-dark-hairline rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
              />
              <input
                type="number"
                min="1"
                max="31"
                placeholder="Day"
                value={newBill.dueDay}
                onChange={(e) => setNewBill({ ...newBill, dueDay: e.target.value })}
                className="w-20 h-9 px-3 text-sm bg-paper dark:bg-dark-base border border-hairline dark:border-dark-hairline rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>
            <div className="flex gap-2">
              <select
                value={newBill.category}
                onChange={(e) => setNewBill({ ...newBill, category: e.target.value })}
                className="flex-1 h-9 px-3 text-sm bg-paper dark:bg-dark-base border border-hairline dark:border-dark-hairline rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
              <select
                value={newBill.paymentMode}
                onChange={(e) => setNewBill({ ...newBill, paymentMode: e.target.value as any })}
                className="w-24 h-9 px-3 text-sm bg-paper dark:bg-dark-base border border-hairline dark:border-dark-hairline rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
              >
                {PAYMENT_MODES.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={handleAddBill}
              className="w-full h-9 text-sm text-white bg-accent hover:bg-accent-pressed rounded-lg focus:outline-none focus:ring-2 focus:ring-accent transition-colors duration-150"
            >
              Add bill
            </button>
          </div>
        )}
      </section>

      {/* Data */}
      <section className="px-4 pb-4">
        <h3 className="text-xs font-medium text-muted dark:text-[#8B8A83] uppercase tracking-wide mb-2">
          Data
        </h3>
        <button
          type="button"
          onClick={handleClearData}
          className="w-full h-10 text-sm text-pending border border-hairline dark:border-dark-hairline rounded-lg hover:bg-pending/5 focus:outline-none focus:ring-2 focus:ring-accent"
        >
          Clear all data
        </button>
      </section>

      {/* Install */}
      <section className="px-4 pb-4">
        <h3 className="text-xs font-medium text-muted dark:text-[#8B8A83] uppercase tracking-wide mb-2">
          Install app
        </h3>
        <p className="text-xs text-muted dark:text-[#8B8A83] leading-relaxed">
          <strong>Android:</strong> Tap the browser menu, then "Add to Home screen" or "Install app".
        </p>
        <p className="text-xs text-muted dark:text-[#8B8A83] leading-relaxed mt-1">
          <strong>iOS Safari:</strong> Tap the Share button, then "Add to Home Screen".
        </p>
      </section>

      {/* About */}
      <section className="px-4 pb-8">
        <div className="text-xs text-muted/60 dark:text-[#8B8A83]/60 text-center space-y-0.5">
          <p>Made by {BRAND_NAME}</p>
          <p>v1.0.0</p>
        </div>
      </section>
    </div>
  );
}
