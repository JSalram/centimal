export const EXPENSE_CATEGORIES = [
  'alimentacion',
  'transporte',
  'vivienda',
  'ocio',
  'salud',
  'servicios',
  'otros',
] as const;

export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];

export interface Expense {
  readonly id: string;
  readonly amountCents: number;
  readonly category: ExpenseCategory;
  readonly description: string;
  readonly dateISO: string;   // Formato YYYY-MM-DD
  readonly yearMonth: string; // Formato YYYY-MM (indexable para consultas mensuales)
}

export interface CreateExpenseInput {
  readonly amountEuros: number;
  readonly category: ExpenseCategory;
  readonly description: string;
  readonly dateISO: string;
}

const ISO_DATE_REGEX = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;

export function isValidExpenseCategory(value: string): value is ExpenseCategory {
  return (EXPENSE_CATEGORIES as readonly string[]).includes(value);
}

export function eurosToCents(euros: number): number {
  if (!Number.isFinite(euros) || euros <= 0) {
    throw new Error('El importe del gasto debe ser un número positivo.');
  }

  const cents = Math.round(euros * 100);
  if (cents <= 0) {
    throw new Error('El importe mínimo registrable es de 0,01 €.');
  }

  return cents;
}

export function centsToEuros(cents: number): number {
  return cents / 100;
}

export function extractYearMonth(dateISO: string): string {
  if (!ISO_DATE_REGEX.test(dateISO)) {
    throw new Error(`Fecha inválida "${dateISO}". Se esperaba formato YYYY-MM-DD.`);
  }

  const [yearStr, monthStr, dayStr] = dateISO.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);

  const parsedDate = new Date(Date.UTC(year, month - 1, day));
  const isRealCalendarDate =
    parsedDate.getUTCFullYear() === year &&
    parsedDate.getUTCMonth() === month - 1 &&
    parsedDate.getUTCDate() === day;

  if (!isRealCalendarDate) {
    throw new Error(`La fecha "${dateISO}" no existe en el calendario.`);
  }

  return `${yearStr}-${monthStr}`;
}

export function createExpense(input: CreateExpenseInput, id: string): Expense {
  const trimmedId = id.trim();
  if (!trimmedId) {
    throw new Error('El identificador del gasto es obligatorio.');
  }

  const trimmedDescription = input.description.trim();
  if (!trimmedDescription) {
    throw new Error('La descripción del gasto no puede estar vacía.');
  }

  if (!isValidExpenseCategory(input.category)) {
    throw new Error(`Categoría no válida: "${input.category}".`);
  }

  return {
    id: trimmedId,
    amountCents: eurosToCents(input.amountEuros),
    category: input.category,
    description: trimmedDescription,
    dateISO: input.dateISO,
    yearMonth: extractYearMonth(input.dateISO),
  };
}