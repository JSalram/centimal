import React from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Expense } from '../domain/expense';
import {
  CATEGORY_META,
  formatCentsEUR,
  formatDateLabel,
} from './MonthlyComparisonCard';

export interface ExpenseListProps {
  readonly expenses: readonly Expense[];
  readonly isLoading: boolean;
  readonly isMutating: boolean;
  readonly onDeleteExpense: (id: string) => Promise<void>;
  readonly onPressAddFirst?: () => void;
}

export function ExpenseList({
  expenses,
  isLoading,
  isMutating,
  onDeleteExpense,
  onPressAddFirst,
}: ExpenseListProps) {
  const handleConfirmDelete = (expense: Expense) => {
    if (isMutating) {
      return;
    }

    Alert.alert(
      'Eliminar gasto',
      `¿Quieres eliminar "${expense.description}" (${formatCentsEUR(expense.amountCents)})?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: () => {
            void onDeleteExpense(expense.id);
          },
        },
      ]
    );
  };

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>Movimientos del mes</Text>
        <Text style={styles.counterBadge}>{expenses.length}</Text>
      </View>

      {isLoading && expenses.length === 0 ? (
        <View style={styles.centeredState}>
          <ActivityIndicator size="small" color="#0F172A" />
          <Text style={styles.stateText}>Cargando gastos...</Text>
        </View>
      ) : expenses.length === 0 ? (
        <View style={styles.centeredState}>
          <Text style={styles.emptyTitle}>Aún no hay gastos en este mes</Text>
          <Text style={styles.stateText}>
            Registra tu primer movimiento para calcular el total mensual y compararlo.
          </Text>
          {onPressAddFirst && (
            <Pressable
              accessibilityRole="button"
              onPress={onPressAddFirst}
              style={({ pressed }) => [
                styles.emptyActionButton,
                pressed && styles.emptyActionButtonPressed,
              ]}
            >
              <Text style={styles.emptyActionText}>+ Añadir primer gasto</Text>
            </Pressable>
          )}
        </View>
      ) : (
        <View style={styles.listContainer}>
          {expenses.map((expense, index) => {
            const meta = CATEGORY_META[expense.category];
            const isLast = index === expenses.length - 1;

            return (
              <View
                key={expense.id}
                style={[styles.itemRow, !isLast && styles.itemDivider]}
              >
                <View
                  style={[
                    styles.categoryIndicator,
                    { backgroundColor: meta.color },
                  ]}
                />

                <View style={styles.itemInfo}>
                  <Text style={styles.itemDescription} numberOfLines={1}>
                    {expense.description}
                  </Text>
                  <Text style={styles.itemMeta}>
                    {meta.label} · {formatDateLabel(expense.dateISO)}
                  </Text>
                </View>

                <View style={styles.itemRight}>
                  <Text style={styles.itemAmount}>
                    {formatCentsEUR(expense.amountCents)}
                  </Text>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Eliminar ${expense.description}`}
                    disabled={isMutating}
                    onPress={() => handleConfirmDelete(expense)}
                    hitSlop={8}
                    style={({ pressed }) => [
                      styles.deleteButton,
                      pressed && styles.deleteButtonPressed,
                    ]}
                  >
                    <Text style={styles.deleteButtonText}>Eliminar</Text>
                  </Pressable>
                </View>
              </View>
            );
          })}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 12,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
  },
  counterBadge: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
    overflow: 'hidden',
  },
  centeredState: {
    alignItems: 'center',
    paddingVertical: 20,
    paddingHorizontal: 12,
    gap: 8,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1E293B',
    textAlign: 'center',
  },
  stateText: {
    fontSize: 13,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 18,
  },
  emptyActionButton: {
    marginTop: 6,
    backgroundColor: '#0F172A',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
  },
  emptyActionButtonPressed: {
    opacity: 0.88,
  },
  emptyActionText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  listContainer: {
    gap: 2,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 11,
    gap: 10,
  },
  itemDivider: {
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  categoryIndicator: {
    width: 10,
    height: 34,
    borderRadius: 999,
  },
  itemInfo: {
    flex: 1,
    gap: 3,
  },
  itemDescription: {
    fontSize: 15,
    fontWeight: '600',
    color: '#0F172A',
  },
  itemMeta: {
    fontSize: 12,
    color: '#64748B',
  },
  itemRight: {
    alignItems: 'flex-end',
    gap: 4,
  },
  itemAmount: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
  },
  deleteButton: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  deleteButtonPressed: {
    backgroundColor: '#FEE2E2',
  },
  deleteButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#DC2626',
  },
});