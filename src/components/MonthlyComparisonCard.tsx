import React from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { EXPENSE_CATEGORIES, ExpenseCategory } from '../domain/expense';
import { MonthComparison } from '../domain/monthlyAnalytics';

export interface CategoryVisualMeta {
  readonly label: string;
  readonly color: string;
}

export const CATEGORY_META: Record<ExpenseCategory, CategoryVisualMeta> = {
  alimentacion: { label: 'Alimentación', color: '#16A34A' },
  transporte: { label: 'Transporte', color: '#0284C7' },
  vivienda: { label: 'Vivienda', color: '#7C3AED' },
  ocio: { label: 'Ocio', color: '#EA580C' },
  salud: { label: 'Salud', color: '#DC2626' },
  servicios: { label: 'Servicios', color: '#0D9488' },
  otros: { label: 'Otros', color: '#64748B' },
};

const MONTH_NAMES_ES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
] as const;

export function formatCentsEUR(cents: number): string {
  const isNegative = cents < 0;
  const absCents = Math.round(Math.abs(cents));
  const eurosPart = Math.floor(absCents / 100).toString();
  const centsPart = String(absCents % 100).padStart(2, '0');
  const formattedEuros = eurosPart.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${isNegative ? '-' : ''}${formattedEuros},${centsPart} €`;
}

export function formatYearMonthLabel(yearMonth: string): string {
  const [yearStr, monthStr] = yearMonth.split('-');
  const monthIndex = Number(monthStr) - 1;
  const monthName = MONTH_NAMES_ES[monthIndex];
  if (!yearStr || !monthName) {
    return yearMonth;
  }
  return `${monthName} ${yearStr}`;
}

export function formatShortYearMonthLabel(yearMonth: string): string {
  const [yearStr, monthStr] = yearMonth.split('-');
  const monthIndex = Number(monthStr) - 1;
  const monthName = MONTH_NAMES_ES[monthIndex];
  if (!yearStr || !monthName) {
    return yearMonth;
  }
  return `${monthName.slice(0, 3)} ${yearStr.slice(-2)}`;
}

export function formatDateLabel(dateISO: string): string {
  const [yearStr, monthStr, dayStr] = dateISO.split('-');
  const monthIndex = Number(monthStr) - 1;
  const monthName = MONTH_NAMES_ES[monthIndex];
  if (!yearStr || !monthName || !dayStr) {
    return dateISO;
  }
  return `${Number(dayStr)} ${monthName.slice(0, 3).toLowerCase()} ${yearStr}`;
}

function formatSignedCentsEUR(cents: number): string {
  if (cents > 0) {
    return `+${formatCentsEUR(cents)}`;
  }
  return formatCentsEUR(cents);
}

function formatPercentageChange(percentage: number | null): string {
  if (percentage === null) {
    return 'Sin datos previos';
  }
  const sign = percentage > 0 ? '+' : '';
  return `${sign}${percentage.toFixed(1).replace('.', ',')} %`;
}

export interface MonthlyComparisonCardProps {
  readonly selectedYearMonth: string;
  readonly isCurrentMonth: boolean;
  readonly comparisonYearMonth: string | null;
  readonly effectiveComparisonYearMonth: string;
  readonly availableYearMonths: readonly string[];
  readonly comparison: MonthComparison;
  readonly onPreviousMonth: () => void;
  readonly onNextMonth: () => void;
  readonly onGoToCurrentMonth: () => void;
  readonly onSelectComparisonMonth: (yearMonth: string | null) => void;
}

export function MonthlyComparisonCard({
  selectedYearMonth,
  isCurrentMonth,
  comparisonYearMonth,
  effectiveComparisonYearMonth,
  availableYearMonths,
  comparison,
  onPreviousMonth,
  onNextMonth,
  onGoToCurrentMonth,
  onSelectComparisonMonth,
}: MonthlyComparisonCardProps) {
  const { current, previous, differenceCents, percentageChange } = comparison;

  const isHigherSpending = differenceCents > 0;
  const isLowerSpending = differenceCents < 0;

  const badgeStyle = isHigherSpending
    ? styles.badgeIncrease
    : isLowerSpending
      ? styles.badgeDecrease
      : styles.badgeNeutral;

  const badgeTextStyle = isHigherSpending
    ? styles.badgeTextIncrease
    : isLowerSpending
      ? styles.badgeTextDecrease
      : styles.badgeTextNeutral;

  const selectableReferenceMonths = availableYearMonths.filter(
    (month) => month !== selectedYearMonth
  );

  const activeCategories = EXPENSE_CATEGORIES.map((category) => ({
    category,
    amountCents: current.byCategory[category],
  }))
    .filter((item) => item.amountCents > 0)
    .sort((a, b) => b.amountCents - a.amountCents);

  return (
    <View style={styles.card}>
      <View style={styles.monthHeader}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Mes anterior"
          onPress={onPreviousMonth}
          style={({ pressed }) => [
            styles.navButton,
            pressed && styles.navButtonPressed,
          ]}
        >
          <Text style={styles.navButtonText}>‹</Text>
        </Pressable>

        <View style={styles.monthTitleContainer}>
          <Text style={styles.monthTitle}>
            {formatYearMonthLabel(selectedYearMonth)}
          </Text>
          <Text style={styles.transactionSubtitle}>
            {current.transactionCount === 1
              ? '1 gasto registrado'
              : `${current.transactionCount} gastos registrados`}
          </Text>

          {!isCurrentMonth && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Volver al mes actual"
              onPress={onGoToCurrentMonth}
              hitSlop={6}
              style={({ pressed }) => [
                styles.currentMonthButton,
                pressed && styles.currentMonthButtonPressed,
              ]}
            >
              <Text style={styles.currentMonthButtonText}>
                Volver al mes actual
              </Text>
            </Pressable>
          )}
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Mes siguiente"
          onPress={onNextMonth}
          style={({ pressed }) => [
            styles.navButton,
            pressed && styles.navButtonPressed,
          ]}
        >
          <Text style={styles.navButtonText}>›</Text>
        </Pressable>
      </View>

      <Text style={styles.totalAmount}>{formatCentsEUR(current.totalCents)}</Text>

      <View style={styles.comparisonBox}>
        <View style={styles.comparisonRow}>
          <View style={styles.comparisonLabelBlock}>
            <Text style={styles.comparisonCaption}>
              Frente a {formatYearMonthLabel(effectiveComparisonYearMonth)}
            </Text>
            <Text style={styles.comparisonReferenceValue}>
              {formatCentsEUR(previous.totalCents)}
            </Text>
          </View>

          <View style={[styles.deltaBadge, badgeStyle]}>
            <Text style={[styles.deltaAmountText, badgeTextStyle]}>
              {formatSignedCentsEUR(differenceCents)}
            </Text>
            <Text style={[styles.deltaPercentText, badgeTextStyle]}>
              {formatPercentageChange(percentageChange)}
            </Text>
          </View>
        </View>

        {selectableReferenceMonths.length > 0 && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.referenceChipsRow}
          >
            <Pressable
              onPress={() => onSelectComparisonMonth(null)}
              style={[
                styles.referenceChip,
                comparisonYearMonth === null && styles.referenceChipActive,
              ]}
            >
              <Text
                style={[
                  styles.referenceChipText,
                  comparisonYearMonth === null &&
                    styles.referenceChipTextActive,
                ]}
              >
                Mes anterior
              </Text>
            </Pressable>

            {selectableReferenceMonths.map((month) => {
              const isSelected = comparisonYearMonth === month;
              return (
                <Pressable
                  key={month}
                  onPress={() => onSelectComparisonMonth(month)}
                  style={[
                    styles.referenceChip,
                    isSelected && styles.referenceChipActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.referenceChipText,
                      isSelected && styles.referenceChipTextActive,
                    ]}
                  >
                    {formatShortYearMonthLabel(month)}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        )}
      </View>

      <View style={styles.breakdownSection}>
        <Text style={styles.sectionTitle}>Desglose por categoría</Text>

        {activeCategories.length === 0 ? (
          <Text style={styles.emptyBreakdownText}>
            Sin gastos registrados en este mes.
          </Text>
        ) : (
          activeCategories.map(({ category, amountCents }) => {
            const meta = CATEGORY_META[category];
            const ratio =
              current.totalCents > 0
                ? (amountCents / current.totalCents) * 100
                : 0;
            const widthPercent = Math.min(100, Math.max(4, Math.round(ratio)));

            return (
              <View key={category} style={styles.categoryRow}>
                <View style={styles.categoryHeader}>
                  <View style={styles.categoryNameGroup}>
                    <View
                      style={[
                        styles.categoryDot,
                        { backgroundColor: meta.color },
                      ]}
                    />
                    <Text style={styles.categoryLabel}>{meta.label}</Text>
                  </View>

                  <Text style={styles.categoryAmount}>
                    {formatCentsEUR(amountCents)}{' '}
                    <Text style={styles.categoryPercent}>
                      ({Math.round(ratio)} %)
                    </Text>
                  </Text>
                </View>

                <View style={styles.progressTrack}>
                  <View
                    style={[
                      styles.progressFill,
                      {
                        width: `${widthPercent}%`,
                        backgroundColor: meta.color,
                      },
                    ]}
                  />
                </View>
              </View>
            );
          })
        )}
      </View>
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
    gap: 14,
  },
  monthHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  navButton: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  navButtonPressed: {
    backgroundColor: '#E2E8F0',
  },
  navButtonText: {
    fontSize: 22,
    fontWeight: '600',
    color: '#0F172A',
    lineHeight: 24,
  },
  monthTitleContainer: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  monthTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#0F172A',
  },
  transactionSubtitle: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  currentMonthButton: {
    marginTop: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: '#E2E8F0',
  },
  currentMonthButtonPressed: {
    backgroundColor: '#CBD5E1',
  },
  currentMonthButtonText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0F172A',
  },
  totalAmount: {
    fontSize: 32,
    fontWeight: '800',
    color: '#0F172A',
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  comparisonBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 10,
  },
  comparisonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  comparisonLabelBlock: {
    flex: 1,
  },
  comparisonCaption: {
    fontSize: 12,
    color: '#64748B',
  },
  comparisonReferenceValue: {
    fontSize: 15,
    fontWeight: '700',
    color: '#334155',
    marginTop: 2,
  },
  deltaBadge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    alignItems: 'flex-end',
  },
  badgeIncrease: {
    backgroundColor: '#FEE2E2',
  },
  badgeDecrease: {
    backgroundColor: '#DCFCE7',
  },
  badgeNeutral: {
    backgroundColor: '#E2E8F0',
  },
  deltaAmountText: {
    fontSize: 13,
    fontWeight: '700',
  },
  deltaPercentText: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 1,
  },
  badgeTextIncrease: {
    color: '#B91C1C',
  },
  badgeTextDecrease: {
    color: '#15803D',
  },
  badgeTextNeutral: {
    color: '#475569',
  },
  referenceChipsRow: {
    flexDirection: 'row',
    gap: 6,
    paddingTop: 2,
  },
  referenceChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  referenceChipActive: {
    backgroundColor: '#0F172A',
    borderColor: '#0F172A',
  },
  referenceChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
  },
  referenceChipTextActive: {
    color: '#FFFFFF',
  },
  breakdownSection: {
    gap: 10,
    paddingTop: 4,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
  },
  emptyBreakdownText: {
    fontSize: 13,
    color: '#64748B',
  },
  categoryRow: {
    gap: 5,
  },
  categoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  categoryNameGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  categoryDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  categoryLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1E293B',
  },
  categoryAmount: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
  },
  categoryPercent: {
    fontWeight: '500',
    color: '#64748B',
  },
  progressTrack: {
    height: 6,
    borderRadius: 999,
    backgroundColor: '#F1F5F9',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
  },
});