import DateTimePicker, {
  DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CreateExpenseInput, EXPENSE_CATEGORIES } from '../domain/expense';
import { UseExpenseFormResult, getTodayISO } from '../hooks/useExpenseForm';
import { CATEGORY_META, formatDateLabel } from './MonthlyComparisonCard';

function getYesterdayISO(now: Date = new Date()): string {
  const yesterday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() - 1
  );
  return getTodayISO(yesterday);
}

function parseISODateToLocal(dateISO: string): Date {
  const [yearStr, monthStr, dayStr] = dateISO.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);

  if (!year || !month || !day) {
    return new Date();
  }

  return new Date(year, month - 1, day, 12, 0, 0);
}

export interface AddExpenseFormProps {
  readonly visible: boolean;
  readonly form: UseExpenseFormResult;
  readonly isSubmitting: boolean;
  readonly onCreateExpense: (input: CreateExpenseInput) => Promise<unknown>;
  readonly onSuccess?: () => void;
  readonly onCancel?: () => void;
}

export function AddExpenseForm({
  visible,
  form,
  isSubmitting,
  onCreateExpense,
  onSuccess,
  onCancel,
}: AddExpenseFormProps) {
  const insets = useSafeAreaInsets();
  const [showDatePicker, setShowDatePicker] = useState<boolean>(false);

  const todayISO = getTodayISO();
  const yesterdayISO = getYesterdayISO();

  const handleClose = () => {
    if (isSubmitting) {
      return;
    }
    Keyboard.dismiss();
    setShowDatePicker(false);
    onCancel?.();
  };

  const handlePressSubmit = async () => {
    if (isSubmitting) {
      return;
    }

    const succeeded = await form.submit(onCreateExpense);
    if (succeeded) {
      Keyboard.dismiss();
      setShowDatePicker(false);
      onSuccess?.();
    }
  };

  const handleToggleDatePicker = () => {
    Keyboard.dismiss();
    setShowDatePicker((prev) => !prev);
  };

  const handleDateChange = (
    event: DateTimePickerEvent,
    selectedDate?: Date
  ) => {
    if (Platform.OS === 'android') {
      setShowDatePicker(false);
    }

    if (event.type === 'set' && selectedDate) {
      form.setDateISO(getTodayISO(selectedDate));
    }
  };

  const handleSelectQuickDate = (targetISO: string) => {
    form.setDateISO(targetISO);
    if (Platform.OS === 'android') {
      setShowDatePicker(false);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={handleClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={[
          styles.backdrop,
          { paddingTop: Math.max(insets.top, 24) },
        ]}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Cerrar ventana de nuevo gasto"
          disabled={isSubmitting}
          onPress={handleClose}
          style={StyleSheet.absoluteFill}
        />

        <View style={styles.sheet}>
          <View style={styles.dragHandle} />

          <View style={styles.headerRow}>
            <Text style={styles.title}>Nuevo gasto</Text>
            {onCancel && (
              <Pressable
                onPress={handleClose}
                disabled={isSubmitting}
                hitSlop={8}
                style={styles.cancelLink}
              >
                <Text style={styles.cancelLinkText}>Cancelar</Text>
              </Pressable>
            )}
          </View>

          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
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
              <Text style={styles.label}>Fecha</Text>
              <View style={styles.dateRow}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Seleccionar fecha en el calendario"
                  disabled={isSubmitting}
                  onPress={handleToggleDatePicker}
                  style={({ pressed }) => [
                    styles.datePickerTrigger,
                    showDatePicker && styles.datePickerTriggerActive,
                    pressed && !isSubmitting && styles.datePickerTriggerPressed,
                  ]}
                >
                  <Text style={styles.dateTriggerText}>
                    {formatDateLabel(form.dateISO)}
                  </Text>
                  <Text style={styles.dateTriggerHint}>Calendario</Text>
                </Pressable>

                <Pressable
                  disabled={isSubmitting}
                  onPress={() => handleSelectQuickDate(todayISO)}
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
                  onPress={() => handleSelectQuickDate(yesterdayISO)}
                  style={[
                    styles.quickDateButton,
                    form.dateISO === yesterdayISO &&
                      styles.quickDateButtonActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.quickDateText,
                      form.dateISO === yesterdayISO &&
                        styles.quickDateTextActive,
                    ]}
                  >
                    Ayer
                  </Text>
                </Pressable>
              </View>

              {showDatePicker && Platform.OS === 'android' && (
                <DateTimePicker
                  value={parseISODateToLocal(form.dateISO)}
                  mode="date"
                  display="default"
                  locale="es-ES"
                  onChange={handleDateChange}
                />
              )}

              {showDatePicker && Platform.OS === 'ios' && (
                <View style={styles.nativePickerWrapper}>
                  <DateTimePicker
                    value={parseISODateToLocal(form.dateISO)}
                    mode="date"
                    display="inline"
                    locale="es-ES"
                    themeVariant="light"
                    onChange={handleDateChange}
                  />
                  <Pressable
                    onPress={() => setShowDatePicker(false)}
                    style={styles.iosDonePickerButton}
                  >
                    <Text style={styles.iosDonePickerText}>
                      Confirmar fecha
                    </Text>
                  </Pressable>
                </View>
              )}
            </View>

            {form.validationError && (
              <View style={styles.errorBanner}>
                <Text style={styles.errorText}>{form.validationError}</Text>
              </View>
            )}
          </ScrollView>

          <View
            style={[
              styles.footer,
              { paddingBottom: Math.max(insets.bottom, 14) },
            ]}
          >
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
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    justifyContent: 'flex-end',
  },
  sheet: {
    width: '100%',
    maxHeight: '100%',
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 10,
    paddingHorizontal: 16,
    borderTopWidth: 1,
    borderColor: '#E2E8F0',
  },
  dragHandle: {
    width: 38,
    height: 4,
    borderRadius: 999,
    backgroundColor: '#CBD5E1',
    alignSelf: 'center',
    marginBottom: 10,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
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
  scrollView: {
    flexShrink: 1,
  },
  scrollContent: {
    paddingTop: 14,
    paddingBottom: 16,
    gap: 14,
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
  datePickerTrigger: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 12,
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 12,
    paddingVertical: 11,
  },
  datePickerTriggerActive: {
    borderColor: '#0F172A',
    backgroundColor: '#F1F5F9',
  },
  datePickerTriggerPressed: {
    opacity: 0.85,
  },
  dateTriggerText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#0F172A',
  },
  dateTriggerHint: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748B',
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
  nativePickerWrapper: {
    marginTop: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
    overflow: 'hidden',
  },
  iosDonePickerButton: {
    alignItems: 'center',
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
  },
  iosDonePickerText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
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
  footer: {
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    backgroundColor: '#FFFFFF',
  },
  submitButton: {
    backgroundColor: '#0F172A',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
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