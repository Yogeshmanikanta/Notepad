import { useState, useRef, useCallback, useEffect } from 'react';
import { Calculator as CalcIcon, Minus, Plus } from 'lucide-react';
import { useStore } from '../store/useStore';
import { evaluateExpression } from '../utils/calculator';
import { getToday } from '../utils/format';

interface Props {
  onOpenCalculator: () => void;
  onEntryAdded: (id: number) => void;
  incomingAmount?: number | null;
  onIncomingAmountConsumed?: () => void;
}

export default function QuickEntryBar({
  onOpenCalculator,
  onEntryAdded,
  incomingAmount,
  onIncomingAmountConsumed,
}: Props) {
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [isMinus, setIsMinus] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedPaymentMode, setSelectedPaymentMode] = useState<string | null>(null);
  const [showAutocomplete, setShowAutocomplete] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);
  const addEntry = useStore((s) => s.addEntry);
  const getAutocompleteNames = useStore((s) => s.getAutocompleteNames);
  const getLastEntryByName = useStore((s) => s.getLastEntryByName);

  useEffect(() => {
    if (incomingAmount !== undefined && incomingAmount !== null) {
      if (incomingAmount < 0) {
        setIsMinus(true);
        setAmount(String(Math.abs(incomingAmount)));
      } else {
        setAmount(String(incomingAmount));
      }
      onIncomingAmountConsumed?.();
    }
  }, [incomingAmount, onIncomingAmountConsumed]);

  const suggestions = name.length >= 1
    ? getAutocompleteNames().filter((n) =>
        n.toLowerCase().includes(name.toLowerCase())
      ).slice(0, 5)
    : [];

  const handleSelectSuggestion = useCallback(async (suggested: string) => {
    setName(suggested);
    setShowAutocomplete(false);
    const last = await getLastEntryByName(suggested);
    if (last) {
      setIsMinus(last.amount < 0);
      setAmount(String(Math.abs(last.amount)));
      setSelectedCategory(last.category);
      setSelectedPaymentMode(last.paymentMode);
    }
    nameRef.current?.focus();
  }, [getLastEntryByName]);

  const handleSubmit = useCallback(async () => {
    if (!name.trim()) return;

    const parsedAmount = evaluateExpression(amount);
    if (amount.trim() && parsedAmount === null) return;

    let finalAmount = parsedAmount ?? 0;
    if (isMinus && finalAmount > 0) {
      finalAmount = -finalAmount;
    }

    // Try to find previous entry for defaults if not explicitly selected
    const prev = await getLastEntryByName(name.trim());

    const id = await addEntry({
      name: name.trim(),
      amount: finalAmount,
      category: selectedCategory ?? prev?.category ?? 'other',
      paymentMode: (selectedPaymentMode as any) ?? prev?.paymentMode ?? 'UPI',
      date: getToday(),
      status: 'paid',
    });

    setName('');
    setAmount('');
    setIsMinus(false);
    setSelectedCategory(null);
    setSelectedPaymentMode(null);
    setShowAutocomplete(false);
    onEntryAdded(id);
    nameRef.current?.focus();
  }, [name, amount, isMinus, selectedCategory, selectedPaymentMode, addEntry, getLastEntryByName, onEntryAdded]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleSubmit();
      }
    },
    [handleSubmit]
  );

  return (
    <div className="fixed bottom-[52px] left-0 right-0 z-30 border-t border-hairline dark:border-dark-hairline bg-surface dark:bg-dark-surface pb-safe">
      <div className="mx-auto max-w-[720px] px-4 py-2">
        {/* Autocomplete dropdown */}
        {showAutocomplete && suggestions.length > 0 && (
          <div className="mb-2 rounded-lg border border-hairline dark:border-dark-hairline bg-surface dark:bg-dark-surface overflow-hidden">
            {suggestions.map((s) => (
              <button
                key={s}
                className="w-full text-left px-3 py-2 text-sm text-text dark:text-[#E8E6DC] hover:bg-hairline/30 dark:hover:bg-dark-hairline/30 border-b border-hairline/30 dark:border-dark-hairline/30 last:border-0"
                onClick={() => handleSelectSuggestion(s)}
                type="button"
              >
                {s}
              </button>
            ))}
          </div>
        )}

        {/* Input row */}
        <div className="flex items-center gap-2">
          <input
            ref={nameRef}
            type="text"
            placeholder="Add entry"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setShowAutocomplete(e.target.value.length >= 1);
            }}
            onFocus={() => setShowAutocomplete(name.length >= 1)}
            onBlur={() => setTimeout(() => setShowAutocomplete(false), 150)}
            onKeyDown={handleKeyDown}
            className="flex-1 h-10 px-3 text-sm bg-paper dark:bg-dark-base border border-hairline dark:border-dark-hairline rounded-lg placeholder:text-muted/50 focus:outline-none focus:ring-2 focus:ring-accent"
            aria-label="Entry name"
          />
          <button
            type="button"
            onClick={() => setIsMinus((v) => !v)}
            className={`flex items-center justify-center w-9 h-10 rounded-lg border transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-accent ${
              isMinus
                ? 'border-paid text-paid bg-paid/10'
                : 'border-hairline dark:border-dark-hairline text-muted dark:text-[#8B8A83] hover:text-text'
            }`}
            aria-label={isMinus ? 'Minus (credit/deduction) active' : 'Switch to minus (credit/deduction)'}
            title={isMinus ? 'Minus (subtract/credit)' : 'Plus (expense)'}
          >
            {isMinus ? <Minus size={16} strokeWidth={2} /> : <Plus size={16} strokeWidth={1.5} />}
          </button>
          <input
            type="text"
            inputMode="decimal"
            placeholder="Amount"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            onKeyDown={handleKeyDown}
            className={`w-24 h-10 px-3 text-sm text-right tabular-nums bg-paper dark:bg-dark-base border border-hairline dark:border-dark-hairline rounded-lg placeholder:text-muted/50 focus:outline-none focus:ring-2 focus:ring-accent ${
              isMinus ? 'text-paid' : ''
            }`}
            aria-label="Amount"
          />
          <button
            onClick={onOpenCalculator}
            className="flex items-center justify-center w-10 h-10 rounded-lg border border-hairline dark:border-dark-hairline text-muted dark:text-[#8B8A83] hover:text-accent focus:outline-none focus:ring-2 focus:ring-accent"
            aria-label="Open calculator"
            type="button"
          >
            <CalcIcon size={20} strokeWidth={1.5} />
          </button>
        </div>
      </div>
    </div>
  );
}
