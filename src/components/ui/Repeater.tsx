'use client';

import { toast } from 'sonner';
import { FormField } from '@/components/ui/FormField';

export interface RepeaterFieldSchema<T> {
  name: keyof T & string;
  label: string;
  type?: 'text' | 'number';
  required?: boolean;
  tooltip?: string;
  placeholder?: string;
  span?: 'sp-2' | 'sp-3';
  maxLength?: number;
}

interface RepeaterProps<T extends Record<string, string>> {
  rows: T[];
  onChange: (rows: T[]) => void;
  schema: RepeaterFieldSchema<T>[];
  createEmptyRow: () => T;
  itemLabel: (index: number) => string;
  minRows?: number;
  gridClass?: 'g-2' | 'g-3';
  errors?: (row: T, index: number) => Partial<Record<keyof T, string>>;
}

export function Repeater<T extends Record<string, string>>({
  rows,
  onChange,
  schema,
  createEmptyRow,
  itemLabel,
  minRows = 1,
  gridClass = 'g-3',
  errors,
}: RepeaterProps<T>) {
  function addRow() {
    onChange([...rows, createEmptyRow()]);
  }

  function removeRow(index: number) {
    if (rows.length <= minRows) {
      toast.warning(`Mínimo ${minRows} item${minRows > 1 ? 's' : ''}`, {
        description: 'Mantenha ao menos um registro.',
      });
      return;
    }
    onChange(rows.filter((_, i) => i !== index));
  }

  function updateField(index: number, field: keyof T, value: string) {
    onChange(rows.map((row, i) => (i === index ? { ...row, [field]: value } : row)));
  }

  return (
    <>
      <div className="repeater-container">
        {rows.map((row, index) => {
          const rowErrors: Partial<Record<keyof T, string>> = errors?.(row, index) ?? {};
          return (
            <div className="repeater-item" key={index}>
              <div className="repeater-item-hd">
                <span className="repeater-item-label">{itemLabel(index)}</span>
                <button type="button" className="repeater-rm" onClick={() => removeRow(index)}>
                  ✕ Remover
                </button>
              </div>
              <div className={`grid ${gridClass}`}>
                {schema.map((field) => (
                  <FormField
                    key={field.name}
                    label={field.label}
                    required={field.required}
                    tooltip={field.tooltip}
                    span={field.span}
                    error={rowErrors[field.name]}
                  >
                    <input
                      className="f-input"
                      type={field.type ?? 'text'}
                      placeholder={field.placeholder}
                      maxLength={field.maxLength}
                      value={row[field.name] ?? ''}
                      onChange={(e) => updateField(index, field.name, e.target.value)}
                    />
                  </FormField>
                ))}
              </div>
            </div>
          );
        })}
      </div>
      <button type="button" className="repeater-add-btn" style={{ marginTop: 10 }} onClick={addRow}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="16" />
          <line x1="8" y1="12" x2="16" y2="12" />
        </svg>
        Adicionar
      </button>
    </>
  );
}
