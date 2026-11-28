import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CreateExpenseInput,
  Expense,
  createExpense,
} from '../domain/expense';
import {
  MonthComparison,
  assertValidYearMonth,
  compareMonths,
  getPreviousYearMonth,
} from '../domain/monthlyAnalytics';
import {
  ExpenseRepository,
  sqliteExpenseRepository,
} from '../infrastructure/sqliteExpenseRepository';

export interface UseMonthlyExpensesOptions {
  readonly initialYearMonth?: string;
  readonly repository?: ExpenseRepository;
}

export interface UseMonthlyExpensesResult {
  readonly selectedYearMonth: string;
  readonly isCurrentMonth: boolean;
  readonly comparisonYearMonth: string | null;
  readonly effectiveComparisonYearMonth: string;
  readonly availableYearMonths: readonly string[];
  readonly expenses: readonly Expense[];
  readonly comparison: MonthComparison;
  readonly isLoading: boolean;
  readonly isMutating: boolean;
  readonly error: string | null;
  readonly selectYearMonth: (yearMonth: string) => void;
  readonly selectComparisonYearMonth: (yearMonth: string | null) => void;
  readonly goToPreviousMonth: () => void;
  readonly goToNextMonth: () => void;
  readonly goToCurrentMonth: () => void;
  readonly addExpense: (input: CreateExpenseInput) => Promise<Expense>;
  readonly removeExpense: (id: string) => Promise<void>;
  readonly refresh: () => Promise<void>;
  readonly clearError: () => void;
}

export function getCurrentYearMonth(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

export function shiftYearMonth(yearMonth: string, deltaMonths: number): string {
  assertValidYearMonth(yearMonth);

  const [yearStr, monthStr] = yearMonth.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);

  const totalMonths = year * 12 + (month - 1) + deltaMonths;
  const targetYear = Math.floor(totalMonths / 12);
  const normalizedMonthIndex = ((totalMonths % 12) + 12) % 12;

  return `${targetYear}-${String(normalizedMonthIndex + 1).padStart(2, '0')}`;
}

function generateExpenseId(): string {
  const timestampPart = Date.now().toString(36);
  const randomPartA = Math.random().toString(36).slice(2, 8);
  const randomPartB = Math.random().toString(36).slice(2, 8);
  return `exp_${timestampPart}_${randomPartA}${randomPartB}`;
}

export function useMonthlyExpenses(
  options?: UseMonthlyExpensesOptions
): UseMonthlyExpensesResult {
  const repository = options?.repository ?? sqliteExpenseRepository;

  const [selectedYearMonth, setSelectedYearMonthState] = useState<string>(() => {
    if (options?.initialYearMonth) {
      assertValidYearMonth(options.initialYearMonth);
      return options.initialYearMonth;
    }
    return getCurrentYearMonth();
  });

  const [comparisonYearMonth, setComparisonYearMonthState] = useState<string | null>(
    null
  );
  const [rawExpenses, setRawExpenses] = useState<Expense[]>([]);
  const [storedYearMonths, setStoredYearMonths] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isMutating, setIsMutating] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const activeRequestIdRef = useRef<number>(0);

  const currentYearMonth = getCurrentYearMonth();
  const isCurrentMonth = selectedYearMonth === currentYearMonth;

  const effectiveComparisonYearMonth = useMemo(
    () => comparisonYearMonth ?? getPreviousYearMonth(selectedYearMonth),
    [comparisonYearMonth, selectedYearMonth]
  );

  const loadMonthData = useCallback(async () => {
    const requestId = ++activeRequestIdRef.current;
    setIsLoading(true);
    setError(null);

    try {
      const [fetchedExpenses, availableMonths] = await Promise.all([
        repository.listByYearMonths([
          selectedYearMonth,
          effectiveComparisonYearMonth,
        ]),
        repository.listAvailableYearMonths(),
      ]);

      if (requestId !== activeRequestIdRef.current) {
        return;
      }

      setRawExpenses(fetchedExpenses);
      setStoredYearMonths(availableMonths);
    } catch (err) {
      if (requestId !== activeRequestIdRef.current) {
        return;
      }

      const message =
        err instanceof Error
          ? err.message
          : 'No se pudieron cargar los gastos del mes.';
      setError(message);
    } finally {
      if (requestId === activeRequestIdRef.current) {
        setIsLoading(false);
      }
    }
  }, [repository, selectedYearMonth, effectiveComparisonYearMonth]);

  useEffect(() => {
    void loadMonthData();
  }, [loadMonthData]);

  const expenses = useMemo(
    () => rawExpenses.filter((item) => item.yearMonth === selectedYearMonth),
    [rawExpenses, selectedYearMonth]
  );

  const comparison = useMemo(
    () =>
      compareMonths(
        rawExpenses,
        selectedYearMonth,
        effectiveComparisonYearMonth
      ),
    [rawExpenses, selectedYearMonth, effectiveComparisonYearMonth]
  );

  const availableYearMonths = useMemo(() => {
    const merged = new Set<string>([
      currentYearMonth,
      selectedYearMonth,
      ...storedYearMonths,
    ]);
    return Array.from(merged).sort((a, b) => b.localeCompare(a));
  }, [currentYearMonth, selectedYearMonth, storedYearMonths]);

  const selectYearMonth = useCallback((yearMonth: string) => {
    assertValidYearMonth(yearMonth);
    setSelectedYearMonthState(yearMonth);
    setComparisonYearMonthState(null);
  }, []);

  const selectComparisonYearMonth = useCallback((yearMonth: string | null) => {
    if (yearMonth !== null) {
      assertValidYearMonth(yearMonth);
    }
    setComparisonYearMonthState(yearMonth);
  }, []);

  const goToPreviousMonth = useCallback(() => {
    setSelectedYearMonthState((prev) => shiftYearMonth(prev, -1));
    setComparisonYearMonthState(null);
  }, []);

  const goToNextMonth = useCallback(() => {
    setSelectedYearMonthState((prev) => shiftYearMonth(prev, 1));
    setComparisonYearMonthState(null);
  }, []);

  const goToCurrentMonth = useCallback(() => {
    setSelectedYearMonthState(getCurrentYearMonth());
    setComparisonYearMonthState(null);
  }, []);

  const addExpense = useCallback(
    async (input: CreateExpenseInput): Promise<Expense> => {
      setIsMutating(true);
      setError(null);

      try {
        const newExpense = createExpense(input, generateExpenseId());
        await repository.insert(newExpense);

        if (newExpense.yearMonth !== selectedYearMonth) {
          setSelectedYearMonthState(newExpense.yearMonth);
          setComparisonYearMonthState(null);
        } else {
          await loadMonthData();
        }

        return newExpense;
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : 'No se pudo registrar el gasto.';
        setError(message);
        throw err;
      } finally {
        setIsMutating(false);
      }
    },
    [repository, selectedYearMonth, loadMonthData]
  );

  const removeExpense = useCallback(
    async (id: string): Promise<void> => {
      setIsMutating(true);
      setError(null);

      try {
        await repository.deleteById(id);
        await loadMonthData();
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : 'No se pudo eliminar el gasto.';
        setError(message);
        throw err;
      } finally {
        setIsMutating(false);
      }
    },
    [repository, loadMonthData]
  );

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    selectedYearMonth,
    isCurrentMonth,
    comparisonYearMonth,
    effectiveComparisonYearMonth,
    availableYearMonths,
    expenses,
    comparison,
    isLoading,
    isMutating,
    error,
    selectYearMonth,
    selectComparisonYearMonth,
    goToPreviousMonth,
    goToNextMonth,
    goToCurrentMonth,
    addExpense,
    removeExpense,
    refresh: loadMonthData,
    clearError,
  };
}