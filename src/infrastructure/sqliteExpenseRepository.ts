import { Expense, isValidExpenseCategory } from '../domain/expense';
import { assertValidYearMonth } from '../domain/monthlyAnalytics';
import { getCentimalDatabase } from './database';

interface ExpenseRow {
  readonly id: string;
  readonly amount_cents: number;
  readonly category: string;
  readonly description: string;
  readonly date_iso: string;
  readonly year_month: string;
}

export interface ExpenseRepository {
  insert(expense: Expense): Promise<void>;
  deleteById(id: string): Promise<boolean>;
  listByYearMonth(yearMonth: string): Promise<Expense[]>;
  listByYearMonths(yearMonths: readonly string[]): Promise<Expense[]>;
  listAvailableYearMonths(): Promise<string[]>;
}

function mapRowToExpense(row: ExpenseRow): Expense {
  if (!isValidExpenseCategory(row.category)) {
    throw new Error(
      `Categoría no válida almacenada para el gasto "${row.id}": "${row.category}".`
    );
  }

  if (!Number.isInteger(row.amount_cents) || row.amount_cents <= 0) {
    throw new Error(
      `Importe en céntimos inválido almacenado para el gasto "${row.id}": ${row.amount_cents}.`
    );
  }

  return {
    id: row.id,
    amountCents: row.amount_cents,
    category: row.category,
    description: row.description,
    dateISO: row.date_iso,
    yearMonth: row.year_month,
  };
}

export const sqliteExpenseRepository: ExpenseRepository = {
  async insert(expense: Expense): Promise<void> {
    assertValidYearMonth(expense.yearMonth);
    const db = await getCentimalDatabase();

    await db.runAsync(
      `INSERT INTO expenses (
        id,
        amount_cents,
        category,
        description,
        date_iso,
        year_month
      ) VALUES (?, ?, ?, ?, ?, ?);`,
      [
        expense.id,
        expense.amountCents,
        expense.category,
        expense.description,
        expense.dateISO,
        expense.yearMonth,
      ]
    );
  },

  async deleteById(id: string): Promise<boolean> {
    const trimmedId = id.trim();
    if (!trimmedId) {
      throw new Error('El identificador del gasto a eliminar es obligatorio.');
    }

    const db = await getCentimalDatabase();
    const result = await db.runAsync('DELETE FROM expenses WHERE id = ?;', [
      trimmedId,
    ]);

    return result.changes > 0;
  },

  async listByYearMonth(yearMonth: string): Promise<Expense[]> {
    assertValidYearMonth(yearMonth);
    const db = await getCentimalDatabase();

    const rows = await db.getAllAsync<ExpenseRow>(
      `SELECT
        id,
        amount_cents,
        category,
        description,
        date_iso,
        year_month
      FROM expenses
      WHERE year_month = ?
      ORDER BY date_iso DESC, rowid DESC;`,
      [yearMonth]
    );

    return rows.map(mapRowToExpense);
  },

  async listByYearMonths(yearMonths: readonly string[]): Promise<Expense[]> {
    const uniqueMonths = Array.from(new Set(yearMonths));
    if (uniqueMonths.length === 0) {
      return [];
    }

    for (const month of uniqueMonths) {
      assertValidYearMonth(month);
    }

    const db = await getCentimalDatabase();
    const placeholders = uniqueMonths.map(() => '?').join(', ');

    const rows = await db.getAllAsync<ExpenseRow>(
      `SELECT
        id,
        amount_cents,
        category,
        description,
        date_iso,
        year_month
      FROM expenses
      WHERE year_month IN (${placeholders})
      ORDER BY date_iso DESC, rowid DESC;`,
      uniqueMonths
    );

    return rows.map(mapRowToExpense);
  },

  async listAvailableYearMonths(): Promise<string[]> {
    const db = await getCentimalDatabase();
    const rows = await db.getAllAsync<{ readonly year_month: string }>(
      `SELECT DISTINCT year_month
      FROM expenses
      ORDER BY year_month DESC;`
    );

    return rows.map((row) => row.year_month);
  },
};