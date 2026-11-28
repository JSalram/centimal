import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { CreateExpenseInput, EXPENSE_CATEGORIES } from '../domain/expense';
import { UseExpenseFormResult, getTodayISO } from '../hooks/useExpenseForm';
import { CATEGORY_META } from './MonthlyComparisonCard';

function getYesterdayISO(now: Date = new Date()): string {
  const yesterday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() - 1
  );
  return getTodayISO(yesterday);
}

export interface AddExpenseFormProps {
  readonly form: UseExpenseFormResult;
  readonly isSubmitting: boolean;
  readonly onCreateExpense: (input: CreateExpenseInput) => Promise<unknown>;
  readonly onSuccess?: () => void;
  readonly onCancel?: () => void;
}

export function AddExpenseForm({
  form,
  isSubmitting,
  onCreateExpense,
  onSuccess,
  onCancel,
}: AddExpenseFormProps) {
  const todayISO = getTodayISO();
  const yesterdayISO = getYesterdayISO();

  const handlePressSubmit = async () => {
    if (isSubmitting) {
      return;
    }

    const succeeded = await form.submit(onCreateExpense);
    if (succeeded) {
      onSuccess?.();
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>Nuevo gasto</Text>
        {onCancel && (
          <Pressable
            onPress={onCancel}
            disabled={isSubmitting}
            style={styles.cancelLink}
          >
            <Text style={styles.cancelLinkText}>Cancelar</Text>
          </Pressable>
        )}
      </View>

      <View style={styles.fieldGroup}>
        <Text style={styles.label}>Importe</Text>
        <View style={styles.amountInputWrapper}>
          <TextInput
            value={form.amountText}
            onChangeText={form.setAmountText}
            placeholder="0,00"
            placeholderTextColor="#94A3B8"
            keyboardType="decimal-pad"
            editable={!isSubmitting}
            style={styles.amountInput}
          />
          <Text style={styles.currencySuffix}>€</Text>
        </View>
      </View>

      <View style={styles.fieldGroup}>
        <Text style={styles.label}>Concepto</Text>
        <TextInput
          value={form.description}
          onChangeText={form.setDescription}
          placeholder="Ej. Compra semanal, gasolina, cena..."
          placeholderTextColor="#94A3B8"
          returnKeyType="done"
          editable={!isSubmitting}
          style={styles.textInput}
        />
      </View>

      <View style={styles.fieldGroup}>
        <Text style={styles.label}>Categoría</Text>
        <View style={styles.categoriesGrid}>
          {EXPENSE_CATEGORIES.map((category) => {
            const meta = CATEGORY_META[category];
            const isSelected = form.category === category;

            return (
              <Pressable
                key={category}
                disabled={isSubmitting}
                onPress={() => form.setCategory(category)}
                style={[
                  styles.categoryChip,
                  isSelected && {
                    borderColor: meta.color,
                    backgroundColor: '#F8FAFC',
                  },
                ]}
              >
                <View
                  style={[
                    styles.categoryDot,
                    { backgroundColor: meta.color },
                  ]}
                />
                <Text
                  style={[
                    styles.categoryChipText,
                    isSelected && styles.categoryChipTextSelected,
                  ]}
                >
                  {meta.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.fieldGroup}>
        <Text style={styles.label}>Fecha (AAAA-MM-DD)</Text>
        <View style={styles.dateRow}>
          <TextInput
            value={form.dateISO}
            onChangeText={form.setDateISO}
            placeholder="2026-11-27"
            placeholderTextColor="#94A3B8"
            maxLength={10}
            editable={!isSubmitting}
            style={[styles.textInput, styles.dateInput]}
          />

          <Pressable
            disabled={isSubmitting}
            onPress={() => form.setDateISO(todayISO)}
            style={[
              styles.quickDateButton,
              form.dateISO === todayISO && styles.quickDateButtonActive,
            ]}
          >
            <Text
              style={[
                styles.quickDateText,
                form.dateISO === todayISO && styles.quickDateTextActive,
              ]}
            >
              Hoy
            </Text>
          </Pressable>

          <Pressable
            disabled={isSubmitting}
            onPress={() => form.setDateISO(yesterdayISO)}
            style={[
              styles.quickDateButton,
              form.dateISO === yesterdayISO && styles.quickDateButtonActive,
            ]}
          >
            <Text
              style={[
                styles.quickDateText,
                form.dateISO === yesterdayISO && styles.quickDateTextActive,
              ]}
            >
              Ayer
            </Text>
          </Pressable>
        </View>
      </View>

      {form.validationError && (
        <View style={styles.errorBanner}>
          <Text style={styles.errorText}>{form.validationError}</Text>
        </View>
      )}

      <Pressable
        accessibilityRole="button"
        disabled={isSubmitting}
        onPress={handlePressSubmit}
        style={({ pressed }) => [
          styles.submitButton,
          pressed && !isSubmitting && styles.submitButtonPressed,
          isSubmitting && styles.submitButtonDisabled,
        ]}
      >
        {isSubmitting ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.submitButtonText}>Añadir gasto</Text>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 14,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0F172A',
  },
  cancelLink: {
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  cancelLinkText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748B',
  },
  fieldGroup: {
    gap: 6,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#334155',
  },
  amountInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 12,
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 14,
  },
  amountInput: {
    flex: 1,
    fontSize: 24,
    fontWeight: '700',
    color: '#0F172A',
    paddingVertical: 10,
  },
  currencySuffix: {
    fontSize: 20,
    fontWeight: '700',
    color: '#64748B',
    marginLeft: 8,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 12,
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 15,
    color: '#0F172A',
  },
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
  },
  categoryDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  categoryChipText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#475569',
  },
  categoryChipTextSelected: {
    fontWeight: '700',
    color: '#0F172A',
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dateInput: {
    flex: 1,
  },
  quickDateButton: {
    paddingHorizontal: 12,
    paddingVertical: 11,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    backgroundColor: '#FFFFFF',
  },
  quickDateButtonActive: {
    backgroundColor: '#0F172A',
    borderColor: '#0F172A',
  },
  quickDateText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#475569',
  },
  quickDateTextActive: {
    color: '#FFFFFF',
  },
  errorBanner: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 10,
    padding: 10,
  },
  errorText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#B91C1C',
  },
  submitButton: {
    backgroundColor: '#0F172A',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  submitButtonPressed: {
    opacity: 0.88,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});