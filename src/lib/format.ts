/** Converte string digitada em formato pt-BR ("1.234,56") para número. */
export function parseCurrencyBR(value: string | undefined | null): number | null {
  if (!value) return null;
  const normalized = value.replace(/\./g, '').replace(',', '.');
  const n = parseFloat(normalized);
  return isNaN(n) ? null : n;
}

/** Formata um número para exibição pt-BR ("1234.5" -> "1.234,50"). */
export function formatCurrencyBR(n: number): string {
  return n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/** Máscara de digitação: mantém só dígitos e uma vírgula decimal. */
export function maskCurrencyInput(raw: string): string {
  let v = raw.replace(/[^\d,]/g, '');
  const parts = v.split(',');
  if (parts.length > 2) v = parts[0] + ',' + parts.slice(1).join('');
  return v;
}

/** Formato "editável" ao focar (vírgula -> ponto, sem milhar). */
export function toEditableCurrency(formatted: string): string {
  const n = parseCurrencyBR(formatted);
  if (n === null) return formatted;
  return n.toString().replace('.', ',');
}

/** Para inputs nativos type="number" (valor já em ponto decimal, sem máscara pt-BR). */
export function parseFloatOrNull(value: string | undefined | null): number | null {
  if (!value) return null;
  const n = parseFloat(value);
  return isNaN(n) ? null : n;
}

export function parseIntOrNull(value: string | undefined | null): number | null {
  if (!value) return null;
  const n = parseInt(value, 10);
  return isNaN(n) ? null : n;
}

export function parseDateTimeISO(value: string | undefined | null): string | null {
  if (!value) return null;
  const d = new Date(value);
  return isNaN(d.getTime()) ? null : d.toISOString();
}
