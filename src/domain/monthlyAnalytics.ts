import { EXPENSE_CATEGORIES, Expense, ExpenseCategory } from './expense';

export interface MonthlySummary {
  readonly yearMonth: string;
  readonly totalCents: number;
  readonly transactionCount: number;
  readonly byCategory: Record<ExpenseCategory, number>;
}

export interface MonthComparison {
  readonly current: MonthlySummary;
  readonly previous: MonthlySummary;
  readonly differenceCents: number;
  readonly percentageChange: number | null; // null si el mes anterior tuvo 0 € de gasto
}

const YEAR_MONTH_REGEX = /^\d{4}-(0[1-9]|1[0-2])$/;

export function assertValidYearMonth(yearMonth: string): void {
  if (!YEAR_MONTH_REGEX.test(yearMonth)) {
    throw new Error(`Mes inválido "${yearMonth}". Se esperaba formato YYYY-MM.`);
  }
}

export function getPreviousYearMonth(yearMonth: string): string {
  assertValidYearMonth(yearMonth);

  const [yearStr, monthStr] = yearMonth.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);

  if (month === 1) {
    return `${year - 1}-12`;
  }

  return `${year}-${String(month - 1).padStart(2, '0')}`;
}

function createEmptyCategoryTotals(): Record<ExpenseCategory, number> {
  return EXPENSE_CATEGORIES.reduce(
    (acc, category) => {
      acc[category] = 0;
      return acc;
    },
    {} as Record<ExpenseCategory, number>
  );
}

export function summarizeMonth(
  expenses: readonly Expense[],
  yearMonth: string
): MonthlySummary {
  assertValidYearMonth(yearMonth);

  const byCategory = createEmptyCategoryTotals();
  let totalCents = 0;
  let transactionCount = 0;

  for (const expense of expenses) {
    if (expense.yearMonth !== yearMonth) {
      continue;
    }

    totalCents += expense.amountCents;
    transactionCount += 1;
    byCategory[expense.category] += expense.amountCents;
  }

  return {
    yearMonth,
    totalCents,
    transactionCount,
    byCategory,
  };
}

export function compareMonths(
  expenses: readonly Expense[],
  currentYearMonth: string,
  previousYearMonth: string = getPreviousYearMonth(currentYearMonth)
): MonthComparison {
  const current = summarizeMonth(expenses, currentYearMonth);
  const previous = summarizeMonth(expenses, previousYearMonth);
  const differenceCents = current.totalCents - previous.totalCents;

  const percentageChange =
    previous.totalCents === 0
      ? null
      : Math.round((differenceCents / previous.totalCents) * 10000) / 100;

  return {
    current,
    previous,
    differenceCents,
    percentageChange,
  };
}