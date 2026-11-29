import { useState, useEffect, useRef } from 'react';
import { X, Camera, Trash2, Minus, Plus } from 'lucide-react';
import type { Entry } from '../db/schema';
import { CATEGORIES, PAYMENT_MODES, getCategoryById } from '../utils/constants';
import { evaluateExpression } from '../utils/calculator';

interface Props {
  entry: Entry | null;
  onSave: (id: number, updates: Partial<Entry>) => void;
  onDelete: (id: number) => void;
  onClose: () => void;
}

export default function EntryEditor({ entry, onSave, onDelete, onClose }: Props) {
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [isMinus, setIsMinus] = useState(false);
  const [category, setCategory] = useState('other');
  const [paymentMode, setPaymentMode] = useState<'UPI' | 'Cash' | 'Card'>('UPI');
  const [date, setDate] = useState('');
  const [status, setStatus] = useState<'paid' | 'pending'>('paid');
  const [receiptPhoto, setReceiptPhoto] = useState<string | undefined>(undefined);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (entry) {
      setName(entry.name);
      setIsMinus(entry.amount < 0);
      setAmount(String(Math.abs(entry.amount)));
      setCategory(entry.category);
      setPaymentMode(entry.paymentMode);
      setDate(entry.date);
      setStatus(entry.status);
      setReceiptPhoto(entry.receiptPhoto);
    }
  }, [entry]);

  if (!entry) return null;

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new window.Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;
        const maxDim = 800;

        if (width > height && width > maxDim) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else if (height > maxDim) {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const compressed = canvas.toDataURL('image/jpeg', 0.7);
          setReceiptPhoto(compressed);
        }
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleSave = () => {
    const parsed = evaluateExpression(amount);
    if (!name.trim() || parsed === null) return;

    let finalAmount = parsed;
    if (isMinus && finalAmount > 0) {
      finalAmount = -finalAmount;
    }

    onSave(entry.id!, {
      name: name.trim(),
      amount: finalAmount,
      category,
      paymentMode,
      date,
      status,
      receiptPhoto,
    });
    onClose();
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-50 bg-black/30"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Sheet */}
      <div className="fixed bottom-0 left-0 right-0 z-50 sheet-enter">
        <div className="mx-auto max-w-[720px] rounded-t-xl bg-surface dark:bg-dark-surface border-t border-hairline dark:border-dark-hairline shadow-sm">
          {/* Handle + header */}
          <div className="flex items-center justify-between px-4 pt-3 pb-2">
            <h3 className="text-base font-serif font-medium text-text dark:text-[#E8E6DC]">
              Edit entry
            </h3>
            <button
              onClick={onClose}
              className="p-2 rounded-lg text-muted hover:text-text dark:text-[#8B8A83] dark:hover:text-[#E8E6DC] focus:outline-none focus:ring-2 focus:ring-accent"
              aria-label="Close"
              type="button"
            >
              <X size={20} strokeWidth={1.5} />
            </button>
          </div>

          {/* Fields */}
          <div className="px-4 pb-4 space-y-3">
            <div>
              <label className="block text-xs text-muted dark:text-[#8B8A83] mb-1">Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full h-10 px-3 text-sm bg-paper dark:bg-dark-base border border-hairline dark:border-dark-hairline rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>

            <div>
              <label className="block text-xs text-muted dark:text-[#8B8A83] mb-1">Amount</label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsMinus((v) => !v)}
                  className={`flex items-center justify-center w-10 h-10 rounded-lg border transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-accent ${
                    isMinus
                      ? 'border-paid text-paid bg-paid/10'
                      : 'border-hairline dark:border-dark-hairline text-muted dark:text-[#8B8A83] hover:text-text'
                  }`}
                  aria-label={isMinus ? 'Minus (credit/deduction)' : 'Plus (expense)'}
                  title={isMinus ? 'Minus (subtract/credit)' : 'Plus (expense)'}
                >
                  {isMinus ? <Minus size={16} strokeWidth={2} /> : <Plus size={16} strokeWidth={1.5} />}
                </button>
                <input
                  type="text"
                  inputMode="decimal"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className={`flex-1 h-10 px-3 text-sm text-right tabular-nums bg-paper dark:bg-dark-base border border-hairline dark:border-dark-hairline rounded-lg focus:outline-none focus:ring-2 focus:ring-accent ${
                    isMinus ? 'text-paid' : ''
                  }`}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-muted dark:text-[#8B8A83] mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full h-10 px-3 text-sm bg-paper dark:bg-dark-base border border-hairline dark:border-dark-hairline rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex gap-3">
              <div className="flex-1">
                <label className="block text-xs text-muted dark:text-[#8B8A83] mb-1">Payment</label>
                <select
                  value={paymentMode}
                  onChange={(e) => setPaymentMode(e.target.value as 'UPI' | 'Cash' | 'Card')}
                  className="w-full h-10 px-3 text-sm bg-paper dark:bg-dark-base border border-hairline dark:border-dark-hairline rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
                >
                  {PAYMENT_MODES.map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>
              <div className="flex-1">
                <label className="block text-xs text-muted dark:text-[#8B8A83] mb-1">Date</label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full h-10 px-3 text-sm bg-paper dark:bg-dark-base border border-hairline dark:border-dark-hairline rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-muted dark:text-[#8B8A83] mb-1">Status</label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setStatus('paid')}
                  className={`flex-1 h-10 text-sm rounded-lg border transition-colors duration-150 ${
                    status === 'paid'
                      ? 'bg-paid/10 border-paid text-paid'
                      : 'border-hairline dark:border-dark-hairline text-muted'
                  }`}
                >
                  Paid
                </button>
                <button
                  type="button"
                  onClick={() => setStatus('pending')}
                  className={`flex-1 h-10 text-sm rounded-lg border transition-colors duration-150 ${
                    status === 'pending'
                      ? 'bg-pending/10 border-pending text-pending'
                      : 'border-hairline dark:border-dark-hairline text-muted'
                  }`}
                >
                  Pending
                </button>
              </div>
            </div>

            {/* Receipt Photo */}
            <div>
              <label className="block text-xs text-muted dark:text-[#8B8A83] mb-1">Receipt photo</label>
              <input
                type="file"
                accept="image/*"
                ref={fileInputRef}
                onChange={handleImageUpload}
                className="hidden"
              />
              {receiptPhoto ? (
                <div className="relative inline-block border border-hairline dark:border-dark-hairline rounded-lg overflow-hidden group">
                  <img
                    src={receiptPhoto}
                    alt="Receipt"
                    className="w-20 h-20 object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setReceiptPhoto(undefined)}
                    className="absolute top-1 right-1 p-1 bg-black/60 rounded text-white hover:bg-pending focus:outline-none"
                    aria-label="Remove receipt photo"
                  >
                    <Trash2 size={12} strokeWidth={1.5} />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex items-center gap-1.5 h-9 px-3 text-xs text-muted dark:text-[#8B8A83] border border-hairline dark:border-dark-hairline rounded-lg hover:bg-hairline/30 focus:outline-none focus:ring-2 focus:ring-accent"
                >
                  <Camera size={15} strokeWidth={1.5} />
                  Attach receipt
                </button>
              )}
            </div>

            {/* Actions */}
            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => { onDelete(entry.id!); onClose(); }}
                className="h-10 px-4 text-sm text-pending border border-hairline dark:border-dark-hairline rounded-lg hover:bg-pending/10 focus:outline-none focus:ring-2 focus:ring-accent"
              >
                Delete
              </button>
              <div className="flex-1" />
              <button
                type="button"
                onClick={onClose}
                className="h-10 px-4 text-sm text-muted border border-hairline dark:border-dark-hairline rounded-lg hover:bg-hairline/30 focus:outline-none focus:ring-2 focus:ring-accent"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="h-10 px-5 text-sm text-white bg-accent hover:bg-accent-pressed rounded-lg focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 transition-colors duration-150"
              >
                Save
              </button>
            </div>
          </div>

          {/* Safe area */}
          <div className="pb-safe" />
        </div>
      </div>
    </>
  );
}
