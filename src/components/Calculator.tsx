import { useState, useCallback, useEffect, useRef } from 'react';
import { X, Delete } from 'lucide-react';
import { evaluateExpression } from '../utils/calculator';
import { formatINR } from '../utils/format';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onUseResult: (value: number) => void;
}

interface CalcHistory {
  expression: string;
  result: number;
}

const BUTTONS = [
  ['C', '(', ')', '%'],
  ['7', '8', '9', '/'],
  ['4', '5', '6', '*'],
  ['1', '2', '3', '-'],
  ['0', '.', '=', '+'],
];

export default function Calculator({ isOpen, onClose, onUseResult }: Props) {
  const [expression, setExpression] = useState('');
  const [result, setResult] = useState<number | null>(null);
  const [history, setHistory] = useState<CalcHistory[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (expression) {
      const val = evaluateExpression(expression);
      setResult(val);
    } else {
      setResult(null);
    }
  }, [expression]);

  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
    }
  }, [isOpen]);

  // Keyboard input support
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key === 'Enter') {
        handleEquals();
        return;
      }
      if (e.key === 'Backspace') {
        setExpression((p) => p.slice(0, -1));
        return;
      }
      if (/^[0-9+\-*/.()%]$/.test(e.key)) {
        setExpression((p) => p + e.key);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isOpen]);

  const handleButton = useCallback((btn: string) => {
    if (btn === 'C') {
      setExpression('');
      setResult(null);
      return;
    }
    if (btn === '=') {
      handleEquals();
      return;
    }
    setExpression((p) => p + btn);
  }, []);

  const handleEquals = useCallback(() => {
    if (!expression) return;
    const val = evaluateExpression(expression);
    if (val !== null) {
      setHistory((prev) => [{ expression, result: val }, ...prev].slice(0, 10));
      setExpression(String(val));
      setResult(val);
    }
  }, [expression]);

  const handleBackspace = useCallback(() => {
    setExpression((p) => p.slice(0, -1));
  }, []);

  const handleUseResult = useCallback(() => {
    if (result !== null) {
      onUseResult(result);
      onClose();
    }
  }, [result, onUseResult, onClose]);

  if (!isOpen) return null;

  return (
    <>
      <div
        className="fixed inset-0 z-50 bg-black/30"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="fixed bottom-0 left-0 right-0 z-50 sheet-enter">
        <div className="mx-auto max-w-[720px] rounded-t-xl bg-surface dark:bg-dark-surface border-t border-hairline dark:border-dark-hairline shadow-sm">
          {/* Header */}
          <div className="flex items-center justify-between px-4 pt-3 pb-2">
            <h3 className="text-base font-serif font-medium text-text dark:text-[#E8E6DC]">
              Calculator
            </h3>
            <button
              onClick={onClose}
              className="p-2 rounded-lg text-muted hover:text-text dark:text-[#8B8A83] focus:outline-none focus:ring-2 focus:ring-accent"
              aria-label="Close calculator"
              type="button"
            >
              <X size={20} strokeWidth={1.5} />
            </button>
          </div>

          {/* Display */}
          <div className="px-4 pb-2">
            <div className="rounded-lg bg-paper dark:bg-dark-base border border-hairline dark:border-dark-hairline p-3">
              <input
                ref={inputRef}
                type="text"
                value={expression}
                onChange={(e) => setExpression(e.target.value)}
                className="w-full text-right text-lg tabular-nums bg-transparent border-none outline-none text-text dark:text-[#E8E6DC]"
                placeholder="0"
                aria-label="Calculator expression"
              />
              {result !== null && expression && (
                <div className="text-right text-sm tabular-nums text-muted dark:text-[#8B8A83] mt-1">
                  = {formatINR(result)}
                </div>
              )}
            </div>
          </div>

          {/* Keypad */}
          <div className="px-4 pb-2">
            {BUTTONS.map((row, ri) => (
              <div key={ri} className="flex gap-1.5 mb-1.5">
                {row.map((btn) => (
                  <button
                    key={btn}
                    type="button"
                    onClick={() => handleButton(btn)}
                    className={`flex-1 h-11 text-sm font-medium rounded-lg border border-hairline dark:border-dark-hairline transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-accent ${
                      btn === '='
                        ? 'bg-accent text-white hover:bg-accent-pressed'
                        : btn === 'C'
                          ? 'bg-paper dark:bg-dark-base text-pending hover:bg-hairline/50'
                          : /[+\-*/%()]/.test(btn)
                            ? 'bg-paper dark:bg-dark-base text-accent hover:bg-hairline/50'
                            : 'bg-surface dark:bg-dark-surface text-text dark:text-[#E8E6DC] hover:bg-hairline/30'
                    }`}
                  >
                    {btn}
                  </button>
                ))}
                {ri === 0 && (
                  <button
                    type="button"
                    onClick={handleBackspace}
                    className="flex-1 h-11 flex items-center justify-center rounded-lg border border-hairline dark:border-dark-hairline bg-paper dark:bg-dark-base text-muted hover:text-text focus:outline-none focus:ring-2 focus:ring-accent"
                    aria-label="Backspace"
                  >
                    <Delete size={18} strokeWidth={1.5} />
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* Use result */}
          {result !== null && (
            <div className="px-4 pb-2">
              <button
                type="button"
                onClick={handleUseResult}
                className="w-full h-10 text-sm font-medium text-accent border border-accent rounded-lg hover:bg-accent/5 focus:outline-none focus:ring-2 focus:ring-accent transition-colors duration-150"
              >
                Use {formatINR(result)}
              </button>
            </div>
          )}

          {/* History */}
          {history.length > 0 && (
            <div className="px-4 pb-2">
              <div className="text-xs text-muted dark:text-[#8B8A83] mb-1">Recent</div>
              <div className="max-h-24 overflow-y-auto space-y-0.5">
                {history.map((h, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setExpression(String(h.result))}
                    className="w-full flex justify-between text-xs py-1 px-2 rounded text-muted dark:text-[#8B8A83] hover:bg-hairline/30 dark:hover:bg-dark-hairline/30"
                  >
                    <span className="tabular-nums">{h.expression}</span>
                    <span className="tabular-nums">= {formatINR(h.result)}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="pb-safe" />
        </div>
      </div>
    </>
  );
}
