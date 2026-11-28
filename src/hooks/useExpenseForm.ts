import { useCallback, useState } from 'react';
import {
  CreateExpenseInput,
  ExpenseCategory,
} from '../domain/expense';

export interface UseExpenseFormResult {
  readonly amountText: string;
  readonly category: ExpenseCategory;
  readonly description: string;
  readonly dateISO: string;
  readonly validationError: string | null;
  readonly setAmountText: (value: string) => void;
  readonly setCategory: (value: ExpenseCategory) => void;
  readonly setDescription: (value: string) => void;
  readonly setDateISO: (value: string) => void;
  readonly submit: (
    onCreate: (input: CreateExpenseInput) => Promise<unknown>
  ) => Promise<boolean>;
  readonly reset: () => void;
}

export function getTodayISO(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseEuroAmountInput(rawValue: string): number {
  const normalized = rawValue.trim().replace(',', '.');
  if (!normalized || !/^\d+(\.\d{1,2})?$/.test(normalized)) {
    throw new Error('Introduce un importe válido en euros (ej. 14,50).');
  }

  const parsed = Number(normalized);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    throw new Error('El importe debe ser mayor que 0,00 €.');
  }

  return parsed;
}

export function useExpenseForm(
  defaultCategory: ExpenseCategory = 'alimentacion'
): UseExpenseFormResult {
  const [amountText, setAmountTextState] = useState<string>('');
  const [category, setCategoryState] = useState<ExpenseCategory>(defaultCategory);
  const [description, setDescriptionState] = useState<string>('');
  const [dateISO, setDateISOState] = useState<string>(() => getTodayISO());
  const [validationError, setValidationError] = useState<string | null>(null);

  const setAmountText = useCallback((value: string) => {
    setAmountTextState(value);
    setValidationError(null);
  }, []);

  const setCategory = useCallback((value: ExpenseCategory) => {
    setCategoryState(value);
    setValidationError(null);
  }, []);

  const setDescription = useCallback((value: string) => {
    setDescriptionState(value);
    setValidationError(null);
  }, []);

  const setDateISO = useCallback((value: string) => {
    setDateISOState(value);
    setValidationError(null);
  }, []);

  const reset = useCallback(() => {
    setAmountTextState('');
    setDescriptionState('');
    setDateISOState(getTodayISO());
    setValidationError(null);
  }, []);

  const submit = useCallback(
    async (
      onCreate: (input: CreateExpenseInput) => Promise<unknown>
    ): Promise<boolean> => {
      setValidationError(null);

      try {
        const amountEuros = parseEuroAmountInput(amountText);

        await onCreate({
          amountEuros,
          category,
          description,
          dateISO,
        });

        setAmountTextState('');
        setDescriptionState('');
        return true;
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : 'No se pudo validar el formulario del gasto.';
        setValidationError(message);
        return false;
      }
    },
    [amountText, category, description, dateISO]
  );

  return {
    amountText,
    category,
    description,
    dateISO,
    validationError,
    setAmountText,
    setCategory,
    setDescription,
    setDateISO,
    submit,
    reset,
  };
}