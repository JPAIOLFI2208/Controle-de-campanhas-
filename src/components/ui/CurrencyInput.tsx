'use client';

import { formatCurrencyBR, maskCurrencyInput, parseCurrencyBR, toEditableCurrency } from '@/lib/format';

interface CurrencyInputProps {
  id?: string;
  value: string;
  onChange: (raw: string) => void;
  placeholder?: string;
  hasError?: boolean;
}

export function CurrencyInput({ id, value, onChange, placeholder = '0,00', hasError }: CurrencyInputProps) {
  return (
    <div className="currency-wrap">
      <span className="currency-prefix">R$</span>
      <input
        id={id}
        className={`f-input currency-input${hasError ? ' has-error' : ''}`}
        type="text"
        inputMode="decimal"
        autoComplete="off"
        placeholder={placeholder}
        value={value}
        onFocus={() => {
          if (value) onChange(toEditableCurrency(value));
        }}
        onChange={(e) => onChange(maskCurrencyInput(e.target.value))}
        onBlur={() => {
          const n = parseCurrencyBR(value);
          if (n !== null) onChange(formatCurrencyBR(n));
        }}
      />
    </div>
  );
}
